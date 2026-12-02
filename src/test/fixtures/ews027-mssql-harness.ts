import * as fs from 'fs';
import * as path from 'path';
import { DataSource, EntityMetadata, QueryRunner, TableColumn, getMetadataArgsStorage } from 'typeorm';
import { MSSQLServerContainer, StartedMSSQLServerContainer } from '@testcontainers/mssqlserver';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseModule } from 'src/common/providers/database/database.module';
import { BusLegacyImportControllerModule } from 'src/common/mb-controllers/legacy-import/legacy-import.module';
import { BusLegacyImportController } from 'src/common/mb-controllers/legacy-import/legacy-import.controller';
import { LegacyImportReaderService } from 'src/common/services/legacy-import/legacy-import-reader.service';

/**
 * Harness de integração do ews027 — MSSQL real via Testcontainers
 * (PROTOCOLO-EXECUCAO §5.3).
 *
 * O ews027 lê o Delphi, que é **MSSQL**; Postgres não serve. O schema legado
 * **não existe em migration** (`migration/sqlserver/migrations/260406/…` cria só
 * `tbl_900_syncable_entities` e `tbl_901_syncable_attempt_errors`), então o
 * harness monta o schema com um `DataSource` de teste com `synchronize: true`
 * sobre **todas** as entidades de `src/common/models/delphi/**\/*.entity.ts` e
 * semeia dado sintético.
 *
 * `synchronize` é **exclusivo deste harness** — `migration/sqlserver/typeorm.config.ts`
 * mantém `synchronize: false` e nada aqui atravessa para o runtime.
 */

/** Nome do banco de QA, reproduzido no container para manter a leitura fiel */
export const LEGACY_TEST_DATABASE = 'modulocker_condominios';

const MSSQL_IMAGE = 'mcr.microsoft.com/mssql/server:2022-latest';
const SA_PASSWORD = 'Ews027Str0ng!Pass';

/**
 * Correções pontuais no schema gerado pelo `synchronize`, onde o **mapeamento**
 * do ews027 é mais restrito que o Delphi real. Cada linha é um fato medido na
 * base de QA, não conveniência de teste.
 */
const SCHEMA_PATCHES: { sql: string; why: string }[] = [
    {
        // §5.8.2: dos 11 MLINSTALL de QA, 1 tem IDOWNER NULL (CONDOMINIO COMERCIAL
        // EASYTECH). O mapeamento `MlInstall.idOwner` não declara `nullable: true`,
        // então o synchronize criaria NOT NULL e o cenário do LEFT JOIN — a razão de
        // ser da pendência CondoOwnerMissing — não poderia ser semeado.
        sql: 'ALTER TABLE MLINSTALL ALTER COLUMN IDOWNER int NULL',
        why: 'MLINSTALL.IDOWNER é nulo em 1 dos 11 installs de QA (§5.8.2)',
    },
];

/** Carrega as entidades Delphi do serviço — as 36 existentes e as 5 novas do T1. */
export function loadDelphiEntities(): Function[] {
    const root = path.resolve(__dirname, '../../common/models/delphi');
    const files: string[] = [];

    const walk = (dir: string): void => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name.endsWith('.entity.ts')) files.push(full);
        }
    };
    walk(root);
    files.sort();

    const storage = getMetadataArgsStorage();
    const entities: Function[] = [];
    for (const file of files) {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const loaded = require(file);
        for (const exported of Object.values(loaded)) {
            if (typeof exported !== 'function' || entities.includes(exported)) continue;
            if (storage.tables.some((table) => table.target === exported)) entities.push(exported);
        }
    }

    return entities;
}

/**
 * Monta o schema legado a partir das entidades, contornando a **dupla definição
 * de `MLMCM`**.
 *
 * Duas entidades mapeiam essa tabela — `MlMcm` (traz `ISUPGRADED`, `ETIQUETAMCM`,
 * `TECNOLOGIACOMUNICACAO`, `VERSAOTABLET`, `ENABLEOFFLINEPICKUP`…) e `Modulocker`
 * (traz `MANAGEMENTNODEJS` e `PROTOBUFFER`) — e o snapshot da §6.4 precisa de
 * colunas **das duas**. Sincronizar as duas faz o TypeORM redefinir a mesma
 * tabela em dois formatos e a FK `MLMCM.IDINSTALL → MLINSTALL.IDINSTALL` falha
 * (`bigint` num mapeamento, `int` no outro).
 *
 * Aqui o `synchronize` roda com **uma metadata por tabela** e as colunas
 * exclusivas do mapeamento repetido entram depois por `ALTER TABLE` — o schema
 * final é a **união**, que é o que a tabela do Delphi tem de fato. As entidades
 * repetidas seguem registradas na `DataSource`; só não participam do DDL.
 */
async function synchronizeLegacySchema(dataSource: DataSource): Promise<void> {
    const all = dataSource.entityMetadatas;
    const primary: EntityMetadata[] = [];
    const duplicated: EntityMetadata[] = [];

    for (const metadata of all) {
        const first = primary.find((kept) => kept.tableName === metadata.tableName);
        (first ? duplicated : primary).push(metadata);
    }

    (dataSource as any).entityMetadatas = primary;
    try {
        await dataSource.synchronize();
    } finally {
        (dataSource as any).entityMetadatas = all;
    }

    for (const metadata of duplicated) {
        const kept = primary.find((candidate) => candidate.tableName === metadata.tableName);
        const declared = new Set(kept.columns.map((column) => column.databaseName.toUpperCase()));
        for (const column of metadata.columns) {
            if (declared.has(column.databaseName.toUpperCase())) continue;
            const type = dataSource.driver.createFullType(
                new TableColumn({
                    name: column.databaseName,
                    type: dataSource.driver.normalizeType(column),
                    length: column.length || (dataSource.driver as any).getColumnLength?.(column) || undefined,
                    isNullable: true,
                }),
            );
            await dataSource.query(`ALTER TABLE ${metadata.tableName} ADD ${column.databaseName} ${type} NULL`);
        }
    }
}

/**
 * Relaxa a obrigatoriedade das colunas que não são chave.
 *
 * O mapeamento do ews027 declara quase tudo `NOT NULL`, e o Delphi real **não
 * é assim** — `MLINSTALL.IDOWNER` é nulo em 1 dos 11 installs de QA (§5.8.2) e
 * `MLMCM.DHDESINSTALACAO` é necessariamente nulo num armário instalado. Sem
 * isto o harness só conseguiria semear cenários que o legado não produz.
 *
 * Nenhuma asserção do teste depende de constraint: o que se verifica é o que o
 * leitor devolve. Colunas de chave e as que participam de índice ficam como
 * estão (o `ALTER` falha e é ignorado).
 */
async function relaxNonKeyNullability(dataSource: DataSource): Promise<void> {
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
            await dataSource.query(
                `ALTER TABLE ${column.tableName} ALTER COLUMN ${column.columnName} ${renderType(column)} NULL`,
            );
        } catch {
            // Coluna presa a índice/constraint: segue NOT NULL, e o fixture preenche.
        }
    }
}

/**
 * Remove as unicidades que o `@OneToOne` inventa e que o Delphi **não** tem.
 *
 * As entidades de `models/delphi` usam `@OneToOne` como anotação genérica de
 * "FK para" — `MlComplemento`, por exemplo, declara `@OneToOne` tanto em
 * `IDENDERECO` quanto em `IDTIPOCOMPLEMENTO`. O TypeORM materializa cada uma
 * como UNIQUE (índice/constraint batizado `REL_<hash>`), o que no schema real
 * seria falso: um endereço de unidade tem **vários** complementos (BLOCO *e*
 * APTO — é o que o passo 5 do leitor lê e o que a própria task manda asseverar),
 * e o mesmo tipo de complemento se repete em todo endereço.
 *
 * Mantê-las tornaria o harness incapaz de semear o cenário que o legado produz —
 * mesma classe do patch de `MLINSTALL.IDOWNER`. Nenhuma asserção da suíte depende
 * de constraint: o que se verifica é o que o leitor **devolve**, e o leitor não
 * escreve (R2).
 */
async function dropRelationUniqueIndexes(dataSource: DataSource): Promise<void> {
    const relations = await dataSource.query(`
        SELECT i.name indexName, t.name tableName, i.is_unique_constraint isConstraint
        FROM sys.indexes i
        JOIN sys.tables t ON t.object_id = i.object_id
        WHERE i.is_unique = 1 AND i.name LIKE 'REL[_]%'
    `);

    for (const relation of relations) {
        await dataSource.query(
            relation.isConstraint
                ? `ALTER TABLE ${relation.tableName} DROP CONSTRAINT ${relation.indexName}`
                : `DROP INDEX ${relation.indexName} ON ${relation.tableName}`,
        );
    }
}

function renderType(column: { dataType: string; maxLength: number; precision: number; scale: number }): string {
    const type = column.dataType;
    if (['varchar', 'nvarchar', 'char', 'nchar', 'binary', 'varbinary'].includes(type))
        return `${type}(${column.maxLength === -1 ? 'MAX' : column.maxLength})`;
    if (['decimal', 'numeric'].includes(type)) return `${type}(${column.precision}, ${column.scale})`;
    return type;
}

export interface LegacyMssqlFixture {
    container: StartedMSSQLServerContainer;
    dataSource: DataSource;
    entities: Function[];
    stop: () => Promise<void>;
}

/**
 * Sobe o container MSSQL, cria o banco legado e monta o schema pelas entidades.
 *
 * `ACCEPT_EULA=Y` é obrigatório na imagem — é o que `acceptLicense()` configura.
 */
export async function startLegacyMssql(): Promise<LegacyMssqlFixture> {
    const container = await new MSSQLServerContainer(MSSQL_IMAGE)
        .acceptLicense()
        .withPassword(SA_PASSWORD)
        .start();

    // A imagem não cria banco nenhum: o `withDatabase` do testcontainers é só um
    // rótulo. Criamos o banco legado a partir do `master` antes de sincronizar,
    // para não montar o schema dentro de um banco de sistema.
    const master = new DataSource({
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
        await master.query(`IF DB_ID('${LEGACY_TEST_DATABASE}') IS NULL CREATE DATABASE [${LEGACY_TEST_DATABASE}]`);
    } finally {
        await master.destroy();
    }

    const entities = loadDelphiEntities();

    const dataSource = new DataSource({
        type: 'mssql',
        host: container.getHost(),
        port: container.getPort(),
        username: container.getUsername(),
        password: container.getPassword(),
        database: LEGACY_TEST_DATABASE,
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
    for (const patch of SCHEMA_PATCHES) await dataSource.query(patch.sql);

    return {
        container,
        dataSource,
        entities,
        stop: async () => {
            if (dataSource.isInitialized) await dataSource.destroy();
            await container.stop();
        },
    };
}

/**
 * Semeia dado sintético com IDs explícitos.
 *
 * Semear IDs explícitos é o que torna verificável a asserção de ordenação por
 * `IDLOGTRANSACAO` (§5.6.3): sem isso a ordem do resultado seria indistinguível
 * da ordem de inserção. Isso exige `SET IDENTITY_INSERT` nas tabelas com coluna
 * identity — e há duas armadilhas, ambas medidas neste harness:
 *
 * 1. **O `SET` precisa estar no mesmo batch do `INSERT`.** O driver mssql manda
 *    cada `query()` por `sp_executesql`, que é escopo próprio: um
 *    `SET IDENTITY_INSERT ... ON` emitido sozinho reverte ao fim daquela chamada
 *    e o `INSERT` seguinte falha com *"Cannot insert explicit value for identity
 *    column … when IDENTITY_INSERT is set to OFF"*. Por isso `ON`, `INSERT` e
 *    `OFF` vão numa **única** chamada.
 * 2. **A conexão precisa ser a mesma.** `QueryRunner.connect()` é no-op no driver
 *    mssql e `query()` monta o `Request` sobre o *pool*
 *    (`SqlServerQueryRunner.js:174`); só em transação o runner fixa a conexão
 *    (`startTransaction` faz `this.databaseConnection = pool.transaction()`).
 *    A transação também dá atomicidade ao seed.
 */
export async function seed(dataSource: DataSource, populate: (insert: SeedInsert) => Promise<void>): Promise<void> {

    const runner = dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    try {
        const identityColumns = await loadIdentityColumns(runner);

        const insert: SeedInsert = async (table, values) => {
            const columns = Object.keys(values);
            const identity = identityColumns.get(table.toUpperCase());
            const needsIdentityInsert = identity && columns.some((column) => column.toUpperCase() === identity);

            const placeholders = columns.map((_, index) => `@${index}`).join(', ');
            const statement = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders});`;

            await runner.query(
                needsIdentityInsert
                    ? `SET IDENTITY_INSERT ${table} ON; ${statement} SET IDENTITY_INSERT ${table} OFF;`
                    : statement,
                Object.values(values),
            );
        };

        await populate(insert);
        await runner.commitTransaction();
    } catch (error) {
        await runner.rollbackTransaction();
        throw error;
    } finally {
        await runner.release();
    }
}

export type SeedInsert = (table: string, values: Record<string, unknown>) => Promise<void>;

/** Tabela -> coluna identity, para saber quando ligar o `IDENTITY_INSERT`. */
async function loadIdentityColumns(runner: QueryRunner): Promise<Map<string, string>> {
    const rows = await runner.query(`
        SELECT OBJECT_NAME(object_id) tableName, name columnName
        FROM sys.identity_columns
    `);
    return new Map<string, string>(
        rows.map((row: any) => [String(row.tableName).toUpperCase(), String(row.columnName).toUpperCase()]),
    );
}

/**
 * Harness completo: container + schema + a wiring **de produção** do serviço.
 *
 * O módulo de teste importa o `DatabaseModule` real (é ele que declara a conexão
 * `DatabaseConnection.Legacy` que o leitor injeta) e o
 * `BusLegacyImportControllerModule`, de modo que o teste exercita o mesmo grafo
 * de DI que roda em produção — inclusive o controller do message bus.
 */
export interface Ews027Harness {
    container: StartedMSSQLServerContainer;
    /** Conexão do harness — usada para semear e para conferir R2 */
    dataSource: DataSource;
    moduleRef: TestingModule;
    reader: LegacyImportReaderService;
    controller: BusLegacyImportController;
    stop: () => Promise<void>;
}

export async function bootstrapEws027Harness(): Promise<Ews027Harness> {

    const fixture = await startLegacyMssql();

    process.env.DATABASE_HOST_LEGACY = fixture.container.getHost();
    process.env.DATABASE_PORT_LEGACY = String(fixture.container.getPort());
    process.env.DATABASE_USER_LEGACY = fixture.container.getUsername();
    process.env.DATABASE_PASSWORD_LEGACY = fixture.container.getPassword();
    process.env.DATABASE_DB_LEGACY = LEGACY_TEST_DATABASE;

    const moduleRef = await Test.createTestingModule({
        imports: [
            ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
            DatabaseModule,
            BusLegacyImportControllerModule,
        ],
    }).compile();

    return {
        container: fixture.container,
        dataSource: fixture.dataSource,
        moduleRef,
        reader: moduleRef.get(LegacyImportReaderService),
        controller: moduleRef.get(BusLegacyImportController),
        stop: async () => {
            await moduleRef.close();
            await fixture.stop();
        },
    };
}
