"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchGenerator = void 0;
const searchable_decorator_1 = require("./searchable.decorator");
class SearchGenerator {
    static applyGoogleSearch(queryBuilder, entityClass, searchText, alias = 'entity') {
        if (!searchText || searchText.trim() === '') {
            return queryBuilder;
        }
        const searchableColumns = (0, searchable_decorator_1.getSearchableColumns)(entityClass);
        if (!searchableColumns || searchableColumns.length === 0) {
            return queryBuilder;
        }
        const trimmedSearch = searchText.trim();
        const conditions = [];
        const parameters = {};
        searchableColumns.forEach((column, index) => {
            const paramKey = `search_${index}`;
            switch (column.type) {
                case searchable_decorator_1.SearchColumnType.TEXT:
                    conditions.push(`${alias}.${column.name} ILIKE :${paramKey}`);
                    parameters[paramKey] = `%${trimmedSearch}%`;
                    break;
                case searchable_decorator_1.SearchColumnType.NUMERIC:
                    const numValue = parseFloat(trimmedSearch);
                    if (!isNaN(numValue)) {
                        conditions.push(`${alias}.${column.name} = :${paramKey}`);
                        parameters[paramKey] = numValue;
                    }
                    break;
                case searchable_decorator_1.SearchColumnType.ENUM:
                    if (column.enumObject) {
                        const enumValues = Object.values(column.enumObject);
                        const matchingEnumValue = enumValues.find(value => String(value).toLowerCase() === trimmedSearch.toLowerCase());
                        if (matchingEnumValue) {
                            conditions.push(`${alias}.${column.name} = :${paramKey}`);
                            parameters[paramKey] = matchingEnumValue;
                        }
                    }
                    break;
                case searchable_decorator_1.SearchColumnType.RELATION:
                    if (column.relationConfig) {
                        const relationAlias = `${alias}_${column.relationConfig.relation}`;
                        if (!this.hasJoin(queryBuilder, relationAlias)) {
                            queryBuilder.leftJoin(`${alias}.${column.relationConfig.relation}`, relationAlias);
                        }
                        conditions.push(`${relationAlias}.${column.relationConfig.field} ILIKE :${paramKey}`);
                        parameters[paramKey] = `%${trimmedSearch}%`;
                    }
                    break;
                case searchable_decorator_1.SearchColumnType.DATE:
                    const dateValue = new Date(trimmedSearch);
                    if (!isNaN(dateValue.getTime())) {
                        const startOfDay = new Date(dateValue);
                        startOfDay.setHours(0, 0, 0, 0);
                        const endOfDay = new Date(dateValue);
                        endOfDay.setHours(23, 59, 59, 999);
                        conditions.push(`${alias}.${column.name} BETWEEN :${paramKey}_start AND :${paramKey}_end`);
                        parameters[`${paramKey}_start`] = startOfDay;
                        parameters[`${paramKey}_end`] = endOfDay;
                    }
                    break;
            }
        });
        if (conditions.length > 0) {
            queryBuilder.andWhere(`(${conditions.join(' OR ')})`, parameters);
        }
        return queryBuilder;
    }
    static hasJoin(queryBuilder, alias) {
        const joins = queryBuilder.expressionMap.joinAttributes || [];
        return joins.some((join) => join.alias && join.alias.name === alias);
    }
    static applyTextSearch(queryBuilder, entityClass, searchText, alias = 'entity') {
        if (!searchText || searchText.trim() === '') {
            return queryBuilder;
        }
        const searchableColumns = (0, searchable_decorator_1.getSearchableColumns)(entityClass);
        if (!searchableColumns) {
            return queryBuilder;
        }
        const textColumns = searchableColumns.filter(col => col.type === searchable_decorator_1.SearchColumnType.TEXT);
        if (textColumns.length === 0) {
            return queryBuilder;
        }
        const trimmedSearch = searchText.trim();
        const conditions = textColumns.map((column, index) => `${alias}.${column.name} ILIKE :textSearch_${index}`);
        const parameters = {};
        textColumns.forEach((_, index) => {
            parameters[`textSearch_${index}`] = `%${trimmedSearch}%`;
        });
        queryBuilder.andWhere(`(${conditions.join(' OR ')})`, parameters);
        return queryBuilder;
    }
}
exports.SearchGenerator = SearchGenerator;
//# sourceMappingURL=search-generator.js.map