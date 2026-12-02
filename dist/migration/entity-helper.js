"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEntityColumns = void 0;
const getEntityColumns = async (queryRunner, entity) => {
    const metadata = queryRunner.connection.getMetadata(entity);
    const columnInfo = metadata.columns.map(col => ({
        propertyName: col.propertyName,
        databaseName: col.databaseName,
        type: col.type,
        isNullable: col.isNullable,
        isPrimary: col.isPrimary,
    }));
    return {
        tableName: metadata.tableName,
        entityName: entity.constructor.name ?? undefined,
        columns: columnInfo,
    };
};
exports.getEntityColumns = getEntityColumns;
//# sourceMappingURL=entity-helper.js.map