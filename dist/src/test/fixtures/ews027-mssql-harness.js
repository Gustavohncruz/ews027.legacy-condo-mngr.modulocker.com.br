"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEGACY_TEST_DATABASE = void 0;
exports.loadDelphiEntities = loadDelphiEntities;
exports.startLegacyMssql = startLegacyMssql;
exports.seed = seed;
exports.bootstrapEws027Harness = bootstrapEws027Harness;
const fs = require("fs");
const path = require("path");
const typeorm_1 = require("typeorm");
const mssqlserver_1 = require("@testcontainers/mssqlserver");
const config_1 = require("@nestjs/config");
const testing_1 = require("@nestjs/testing");
const database_module_1 = require("../../common/providers/database/database.module");
const legacy_import_module_1 = require("../../common/mb-controllers/legacy-import/legacy-import.module");
const legacy_import_controller_1 = require("../../common/mb-controllers/legacy-import/legacy-import.controller");
const legacy_import_reader_service_1 = require("../../common/services/legacy-import/legacy-import-reader.service");
exports.LEGACY_TEST_DATABASE = 'modulocker_condominios';
const MSSQL_IMAGE = 'mcr.microsoft.com/mssql/server:2022-latest';
const SA_PASSWORD = 'Ews027Str0ng!Pass';
const SCHEMA_PATCHES = [
    {
        sql: 'ALTER TABLE MLINSTALL ALTER COLUMN IDOWNER int NULL',
        why: 'MLINSTALL.IDOWNER é nulo em 1 dos 11 installs de QA (§5.8.2)',
    },
];
function loadDelphiEntities() {
    const root = path.resolve(__dirname, '../../common/models/delphi');
    const files = [];
    const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory())
                walk(full);
            else if (entry.name.endsWith('.entity.ts'))
                files.push(full);
        }
    };
    walk(root);
    files.sort();
    const storage = (0, typeorm_1.getMetadataArgsStorage)();
    const entities = [];
    for (const file of files) {
        const loaded = require(file);
        for (const exported of Object.values(loaded)) {
            if (typeof exported !== 'function' || entities.includes(exported))
                continue;
            if (storage.tables.some((table) => table.target === exported))
                entities.push(exported);
        }
    }
    return entities;
}
async function synchronizeLegacySchema(dataSource) {
    const all = dataSource.entityMetadatas;
    const primary = [];
    const duplicated = [];
    for (const metadata of all) {
        const first = primary.find((kept) => kept.tableName === metadata.tableName);
        (first ? duplicated : primary).push(metadata);
    }
    dataSource.entityMetadatas = primary;
    try {
        await dataSource.synchronize();
    }
    finally {
        dataSource.entityMetadatas = all;
    }
    for (const metadata of duplicated) {
        const kept = primary.find((candidate) => candidate.tableName === metadata.tableName);
        const declared = new Set(kept.columns.map((column) => column.databaseName.toUpperCase()));
        for (const column of metadata.columns) {
            if (declared.has(column.databaseName.toUpperCase()))
                continue;
            const type = dataSource.driver.createFullType(new typeorm_1.TableColumn({
                name: column.databaseName,
                type: dataSource.driver.normalizeType(column),
                length: column.length || dataSource.driver.getColumnLength?.(column) || undefined,
                isNullable: true,
            }));
            await dataSource.query(`ALTER TABLE ${metadata.tableName} ADD ${column.databaseName} ${type} NULL`);
        }
    }
}
async function relaxNonKeyNullability(dataSource) {
    const columns = await dataSource.query(`
        SELECT
            c.TABLE_NAME                tableName,
            c.COLUMN_NAME               columnName,
            c.DATA_TYPE                 dataType,
            c.CHARACTER_MAXIMUM_LENGTH  maxLength,
            c.NUMERIC_PRECISION         precision,
            c.NUMERIC_SCALE             scale
        FROM INFORMATION_SCHEMA.COLUMNS c
        WHERE c.IS_NULLABLE = 'NO'
          AND COLUMNPROPERTY(OBJECT_ID(c.TABLE_SCHEMA + '.' + c.TABLE_NAME), c.COLUMN_NAME, 'IsIdentity') = 0
          AND NOT EXISTS (
              SELECT 1
              FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
              JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE ku ON ku.CONSTRAINT_NAME = tc.CONSTRAINT_NAME
              WHERE tc.CONSTRAINT_TYPE = 'PRIMARY KEY'
                AND ku.TABLE_NAME = c.TABLE_NAME
                AND ku.COLUMN_NAME = c.COLUMN_NAME
          )
    `);
    for (const column of columns) {
        try {
            await dataSource.query(`ALTER TABLE ${column.tableName} ALTER COLUMN ${column.columnName} ${renderType(column)} NULL`);
        }
        catch {
        }
    }
}
async function dropRelationUniqueIndexes(dataSource) {
    const relations = await dataSource.query(`
        SELECT i.name indexName, t.name tableName, i.is_unique_constraint isConstraint
        FROM sys.indexes i
        JOIN sys.tables t ON t.object_id = i.object_id
        WHERE i.is_unique = 1 AND i.name LIKE 'REL[_]%'
    `);
    for (const relation of relations) {
        await dataSource.query(relation.isConstraint
            ? `ALTER TABLE ${relation.tableName} DROP CONSTRAINT ${relation.indexName}`
            : `DROP INDEX ${relation.indexName} ON ${relation.tableName}`);
    }
}
function renderType(column) {
    const type = column.dataType;
    if (['varchar', 'nvarchar', 'char', 'nchar', 'binary', 'varbinary'].includes(type))
        return `${type}(${column.maxLength === -1 ? 'MAX' : column.maxLength})`;
    if (['decimal', 'numeric'].includes(type))
        return `${type}(${column.precision}, ${column.scale})`;
    return type;
}
async function startLegacyMssql() {
    const container = await new mssqlserver_1.MSSQLServerContainer(MSSQL_IMAGE)
        .acceptLicense()
        .withPassword(SA_PASSWORD)
        .start();
    const master = new typeorm_1.DataSource({
        type: 'mssql',
        host: container.getHost(),
        port: container.getPort(),
        username: container.getUsername(),
        password: container.getPassword(),
        database: 'master',
        options: { encrypt: false, trustServerCertificate: true, useUTC: true },
    });
    await master.initialize();
    try {
        await master.query(`IF DB_ID('${exports.LEGACY_TEST_DATABASE}') IS NULL CREATE DATABASE [${exports.LEGACY_TEST_DATABASE}]`);
    }
    finally {
        await master.destroy();
    }
    const entities = loadDelphiEntities();
    const dataSource = new typeorm_1.DataSource({
        type: 'mssql',
        host: container.getHost(),
        port: container.getPort(),
        username: container.getUsername(),
        password: container.getPassword(),
        database: exports.LEGACY_TEST_DATABASE,
        entities,
        synchronize: false,
        logging: false,
        options: { encrypt: false, trustServerCertificate: true, useUTC: true },
        pool: { max: 5 },
    });
    await dataSource.initialize();
    await synchronizeLegacySchema(dataSource);
    await dropRelationUniqueIndexes(dataSource);
    await relaxNonKeyNullability(dataSource);
    for (const patch of SCHEMA_PATCHES)
        await dataSource.query(patch.sql);
    return {
        container,
        dataSource,
        entities,
        stop: async () => {
            if (dataSource.isInitialized)
                await dataSource.destroy();
            await container.stop();
        },
    };
}
async function seed(dataSource, populate) {
    const runner = dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();
    try {
        const identityColumns = await loadIdentityColumns(runner);
        const insert = async (table, values) => {
            const columns = Object.keys(values);
            const identity = identityColumns.get(table.toUpperCase());
            const needsIdentityInsert = identity && columns.some((column) => column.toUpperCase() === identity);
            const placeholders = columns.map((_, index) => `@${index}`).join(', ');
            const statement = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders});`;
            await runner.query(needsIdentityInsert
                ? `SET IDENTITY_INSERT ${table} ON; ${statement} SET IDENTITY_INSERT ${table} OFF;`
                : statement, Object.values(values));
        };
        await populate(insert);
        await runner.commitTransaction();
    }
    catch (error) {
        await runner.rollbackTransaction();
        throw error;
    }
    finally {
        await runner.release();
    }
}
async function loadIdentityColumns(runner) {
    const rows = await runner.query(`
        SELECT OBJECT_NAME(object_id) tableName, name columnName
        FROM sys.identity_columns
    `);
    return new Map(rows.map((row) => [String(row.tableName).toUpperCase(), String(row.columnName).toUpperCase()]));
}
async function bootstrapEws027Harness() {
    const fixture = await startLegacyMssql();
    process.env.DATABASE_HOST_LEGACY = fixture.container.getHost();
    process.env.DATABASE_PORT_LEGACY = String(fixture.container.getPort());
    process.env.DATABASE_USER_LEGACY = fixture.container.getUsername();
    process.env.DATABASE_PASSWORD_LEGACY = fixture.container.getPassword();
    process.env.DATABASE_DB_LEGACY = exports.LEGACY_TEST_DATABASE;
    const moduleRef = await testing_1.Test.createTestingModule({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
            database_module_1.DatabaseModule,
            legacy_import_module_1.BusLegacyImportControllerModule,
        ],
    }).compile();
    return {
        container: fixture.container,
        dataSource: fixture.dataSource,
        moduleRef,
        reader: moduleRef.get(legacy_import_reader_service_1.LegacyImportReaderService),
        controller: moduleRef.get(legacy_import_controller_1.BusLegacyImportController),
        stop: async () => {
            await moduleRef.close();
            await fixture.stop();
        },
    };
}
//# sourceMappingURL=ews027-mssql-harness.js.map