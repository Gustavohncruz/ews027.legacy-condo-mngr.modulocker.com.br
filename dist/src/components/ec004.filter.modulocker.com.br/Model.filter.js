"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilterModel = exports.OrderPair = exports.Ordenation = exports.FilterPair = exports.FilterArg = exports.FilterType = exports.FilterOperators = void 0;
const filter_dto_1 = require("./filter.dto");
const typeorm_1 = require("typeorm");
const iBaseEntity_1 = require("../ec010.types.modulocker.com.br/baseEntity/iBaseEntity");
var FilterOperators;
(function (FilterOperators) {
    FilterOperators["EQUAL"] = "eq";
    FilterOperators["LTE"] = "lte";
    FilterOperators["GTE"] = "gte";
    FilterOperators["LIKE"] = "like";
    FilterOperators["NOT_EQUAL"] = "neq";
    FilterOperators["REL"] = "rel";
    FilterOperators["BETWEEN"] = "bet";
    FilterOperators["IN"] = "in";
    FilterOperators["SEARCH"] = "search";
})(FilterOperators || (exports.FilterOperators = FilterOperators = {}));
var FilterType;
(function (FilterType) {
    FilterType["STRING"] = "string";
    FilterType["DATE"] = "date";
    FilterType["BOOLEAN"] = "boolean";
    FilterType["ENUM"] = "enum";
    FilterType["NUMBER"] = "number";
})(FilterType || (exports.FilterType = FilterType = {}));
class FilterArg {
}
exports.FilterArg = FilterArg;
class FilterPair {
}
exports.FilterPair = FilterPair;
var Ordenation;
(function (Ordenation) {
    Ordenation["asc"] = "asc";
    Ordenation["desc"] = "desc";
})(Ordenation || (exports.Ordenation = Ordenation = {}));
class OrderPair {
}
exports.OrderPair = OrderPair;
class FilterModel {
    constructor(url_args = undefined, limit = undefined, offset = undefined, order = undefined) {
        this.decoded_args = [];
        this.url_args = url_args;
        this.limit = limit;
        this.offset = offset;
        this.order = order;
    }
    getColumnsToExport() {
        throw new Error('Classe abstrata');
    }
    getWorksheetName() {
        throw new Error('Classe abstrata');
    }
    getFilters(type = undefined) {
        throw new Error('Classe abstrata');
    }
    getOrders(type = undefined) {
        throw new Error('Classe abstrata');
    }
    getFilterQuery(type = undefined) {
        let filters = this.getFilters(type);
        let result = filters.map((filter) => {
            if (!filter?.hide)
                return {
                    attribute: filter.alias,
                    label: filter.label,
                    operators: !filter.isSearch ? filter.operators : 'search',
                    type: filter.type ?? FilterType.STRING,
                    enumValues: filter?.enum ? Object.keys(filter.enum).map(key => filter.enum[key]).filter(value => typeof value === 'string' && value.length > 1) : undefined,
                    enumLabels: filter?.enumLabels ? Object.keys(filter.enumLabels).map(key => filter.enumLabels[key]).filter(value => typeof value === 'string' && value.length > 1) : undefined,
                    isLink: filter?.isLink ?? undefined,
                    subFilterSettings: filter?.subFilterSettings ?? undefined,
                };
        });
        return {
            orders: this.getOrders(type),
            filters: result.filter((res) => res != null),
        };
    }
    strToFilterOperators(operator) {
        switch (operator) {
            case 'eq': return FilterOperators.EQUAL;
            case 'lte': return FilterOperators.LTE;
            case 'gte': return FilterOperators.GTE;
            case 'like': return FilterOperators.LIKE;
            case 'neq': return FilterOperators.NOT_EQUAL;
            case 'rel': return FilterOperators.REL;
            case 'bet': return FilterOperators.BETWEEN;
            case 'in': return FilterOperators.IN;
        }
        throw new Error("Operador inválido");
    }
    extract_url_args(url) {
        url = decodeURI(url);
        let extracted = url.split('[');
        let attribute = extracted[0];
        let operator = extracted[1]?.split(']')[0];
        let vl = url?.split(']=')[1];
        if (attribute?.indexOf('limit') >= 0 || attribute?.indexOf('offset') >= 0 || attribute?.indexOf('order') >= 0)
            return;
        if (attribute?.indexOf('search') >= 0) {
            const vla = decodeURIComponent(url.split('=')[1]).normalize('NFD').replace(/[\u0300-\u036f]/g, "").trim();
            return {
                attribute: 'isSearch',
                operator: FilterOperators.SEARCH,
                value: vla
            };
        }
        if (!attribute || !operator || !vl)
            throw new Error("Filtro inválido");
        return {
            attribute: attribute.toLocaleLowerCase(),
            operator: this.strToFilterOperators(operator.toLocaleLowerCase()),
            value: vl
        };
    }
    check_single_filter(url_filter, account) {
        const filters = this.getFilters(account);
        const pre_load = this.extract_url_args(url_filter);
        if (!pre_load)
            return true;
        let { attribute, operator, value } = { ...pre_load };
        for (const filter of filters) {
            if (attribute.toLowerCase() === filter.alias.toLowerCase() || (operator === FilterOperators.SEARCH) && filter.isSearch) {
                if (filter.enum) {
                    var mappedValues = value.split(',').map((state) => {
                        return filter.enum[state];
                    });
                    value = mappedValues.join(',');
                }
                this.decoded_args.push({
                    attribute: filter.attribute,
                    operator,
                    value,
                    type: filter.enum,
                    isRelation: filter.isRelation ? filter.isRelation : false,
                    entityRelation: filter.entityRelation ? filter.entityRelation : undefined,
                    isSearch: filter.isSearch ?? false,
                    searchAttributes: filter.searchAttributes ?? [],
                    enumTransform: filter.enumTransform ?? undefined
                });
                if (filter.isSearch)
                    return true;
                for (const attr_op of filter.operators)
                    if (attr_op === operator)
                        return true;
            }
        }
        return false;
    }
    validate_filter(account) {
        for (const arg of this.url_args)
            if (!this.check_single_filter(arg, account))
                return false;
        return true;
    }
    makeFilter() {
        let requestByState = false;
        let res = new filter_dto_1.FilterDTO();
        res.offset = this.offset;
        res.limit = this.limit;
        res.order = this.order;
        let where = {};
        let operators = new Map([
            [FilterOperators.EQUAL, typeorm_1.Equal],
            [FilterOperators.GTE, typeorm_1.MoreThanOrEqual],
            [FilterOperators.LTE, typeorm_1.LessThanOrEqual],
            [FilterOperators.LIKE, typeorm_1.ILike],
            [FilterOperators.BETWEEN, typeorm_1.Between],
            [FilterOperators.IN, typeorm_1.In]
        ]);
        let search = [];
        let searchValue = undefined;
        for (const filter of this.decoded_args) {
            if (filter.attribute === 'state')
                requestByState = true;
            if (filter.isRelation) {
                where = this.setWhereRelation(where, filter, operators);
            }
            else if (filter.isSearch) {
                search = filter.searchAttributes;
                searchValue = filter.value;
            }
            else {
                this.setWhere(where, filter, operators);
            }
        }
        if (!requestByState)
            where['state'] = iBaseEntity_1.EntityLifeState.active;
        if (search.length < 1) {
            res['where'] = where;
        }
        else {
            let tmpWhere = [];
            for (const sear of search) {
                let tmp = {};
                Object.assign(tmp, where);
                tmp[sear] = (0, typeorm_1.ILike)(`%${searchValue}%`);
                tmpWhere.push(tmp);
            }
            res['where'] = tmpWhere;
        }
        return res;
    }
    setWhereRelation(where, filter, operators) {
        let value;
        switch (filter.operator) {
            case FilterOperators.EQUAL:
                if (typeof filter.value === 'string') {
                    value = `${filter.value.replaceAll('%20', ' ')}`;
                }
                else {
                    value = filter.value;
                }
                break;
            case FilterOperators.LIKE:
                value = `%${filter.value.replaceAll('%20', ' ')}%`;
                break;
            case FilterOperators.IN:
                value = filter.value.split(',');
                break;
            default:
                throw new Error('FiltroPair com operador inválido');
        }
        const relationsEntities = filter.entityRelation.split('.');
        if (!relationsEntities || relationsEntities.length < 1)
            throw new Error('Relations inválido');
        const currentWhere = {};
        for (let i = relationsEntities.length - 1; i >= 0; i--) {
            let obj = {};
            Object.assign(obj, currentWhere);
            currentWhere[relationsEntities[i]] = {};
            if (i == relationsEntities.length - 1) {
                currentWhere[relationsEntities[i]][filter.attribute] = {};
                currentWhere[relationsEntities[i]][filter.attribute] = operators.get(filter.operator)(value);
            }
            else {
                currentWhere[relationsEntities[i]] = obj;
                delete currentWhere[relationsEntities[i + 1]];
            }
        }
        return this.mergeObjects(where, currentWhere);
    }
    mergeObjects(obj1, obj2) {
        const merged = { ...obj1 };
        for (const key in obj2) {
            if (merged.hasOwnProperty(key) && typeof merged[key] === 'object' && !Array.isArray(merged[key])) {
                merged[key] = this.mergeObjects(merged[key], obj2[key]);
            }
            else {
                merged[key] = obj2[key];
            }
        }
        return merged;
    }
    transformValueToEnum(enumName, value, operator) {
        switch (operator) {
            case FilterOperators.LIKE:
            case FilterOperators.EQUAL:
                return enumName[value];
            case FilterOperators.BETWEEN:
            case FilterOperators.IN:
                let values = value.split(',');
                let result = '';
                values.map((val, index) => result += `${enumName[val]}${index === values.length - 1 ? ',' : ''}`);
                return result;
        }
        return value;
    }
    setWhere(where, filter, operators) {
        let value;
        switch (filter.operator) {
            case FilterOperators.LIKE:
                value = `%${filter.value.replaceAll('%20', ' ')}%`;
                where[filter.attribute] = operators.get(filter.operator)(value);
                break;
            case FilterOperators.BETWEEN:
                const dates = filter.value.split(',');
                const start = new Date(dates[0]);
                const finish = new Date(dates[1]);
                where[filter.attribute] = operators.get(filter.operator)(start, finish);
                break;
            case FilterOperators.IN:
                if (filter.value.at(filter.value.length - 1) === ',') {
                    filter.value = filter.value.substring(0, filter.value.length - 1);
                }
                let ids = filter.value.trim().split(',');
                if (filter.enumTransform) {
                    ids = ids.map((id) => filter.enumTransform[id]);
                }
                where[filter.attribute] = operators.get(filter.operator)(ids);
                break;
            default:
                value = filter.value;
                if (filter.enumTransform)
                    value = filter.enumTransform[value];
                where[filter.attribute] = operators.get(filter.operator)(value);
                break;
        }
    }
}
exports.FilterModel = FilterModel;
//# sourceMappingURL=Model.filter.js.map