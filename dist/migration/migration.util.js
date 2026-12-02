"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setOwner = exports.cleanupTableAndTypes = exports.dropAndCascade = exports.removeFk = exports.createFK = void 0;
const typeorm_1 = require("typeorm");
const createFK = async (queryRunner, referenced, table, columnName) => {
    let fk = new typeorm_1.TableForeignKey({
        columnNames: [columnName],
        referencedColumnNames: ['idx'],
        referencedTableName: referenced.name,
        name: `fk_${table.name}_on_${referenced.name}`,
        onDelete: 'CASCADE'
    });
    await queryRunner.createForeignKey(table, fk);
};
exports.createFK = createFK;
const removeFk = async (queryRunner, table, referenced) => {
    const loadedTable = await queryRunner.getTable(table.name);
    const foreignKey = loadedTable?.foreignKeys.find(fk => fk.name === `fk_${table.name}_on_${referenced.name}`);
    if (foreignKey) {
        await queryRunner.dropForeignKey(table.name, foreignKey);
    }
    else {
        console.warn(`Foreign key fk_${table.name}_on_${referenced.name} not found in table ${table.name}`);
    }
};
exports.removeFk = removeFk;
const dropAndCascade = async (queryRunner, tableName) => {
    try {
        const tableExists = await queryRunner.hasTable(tableName);
        if (!tableExists) {
            console.log(`Table ${tableName} does not exist, skipping drop`);
            return;
        }
        await queryRunner.query(`DROP TABLE IF EXISTS "${tableName}" CASCADE;`);
        console.log(`Dropped table ${tableName} with CASCADE`);
    }
    catch (error) {
        console.error(`Failed to drop table ${tableName}:`, error);
        throw error;
    }
};
exports.dropAndCascade = dropAndCascade;
const cleanupTableAndTypes = async (queryRunner, tableName) => {
    try {
        await queryRunner.query(`DROP TABLE IF EXISTS "${tableName}" CASCADE;`);
        await queryRunner.query(`DROP TYPE IF EXISTS "public"."${tableName}_state_enum" CASCADE;`);
        const enumTypes = [
            `${tableName}_state_enum`,
            `${tableName.toLowerCase()}_state_enum`,
            `${tableName}_status_enum`,
            `${tableName.toLowerCase()}_status_enum`
        ];
        for (const enumType of enumTypes) {
            await queryRunner.query(`DROP TYPE IF EXISTS "public"."${enumType}" CASCADE;`);
        }
        console.log(`Cleaned up table ${tableName} and related types`);
    }
    catch (error) {
        console.error(`Failed to cleanup table ${tableName}:`, error);
        throw error;
    }
};
exports.cleanupTableAndTypes = cleanupTableAndTypes;
const setOwner = async (queryRunner, owner, tablesName) => {
    for (const tableName of tablesName) {
        try {
            await queryRunner.query(`ALTER TABLE "${tableName}" OWNER TO "${owner}";`);
        }
        catch (error) {
            throw error;
        }
    }
};
exports.setOwner = setOwner;
//# sourceMappingURL=migration.util.js.map