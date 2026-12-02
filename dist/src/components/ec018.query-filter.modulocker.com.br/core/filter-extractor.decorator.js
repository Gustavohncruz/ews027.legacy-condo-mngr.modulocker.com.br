"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilterExtractor = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const filter_generator_1 = require("./filter-generator");
const filter_types_1 = require("./filter-types");
const filterOperators = new Map([
    ['eq', typeorm_1.Equal],
    ['like', typeorm_1.ILike],
    ['between', typeorm_1.Between],
    ['gte', '>='],
    ['lte', '<='],
    ['in', 'IN'],
]);
const stringOperators = ['eq', 'like', 'between', 'gte', 'lte', 'in'];
const validateArgs = (operator, attribute, value, filters) => {
    common_1.Logger.debug(operator, 'filter-extract');
    common_1.Logger.debug(attribute, 'filter-extract');
    common_1.Logger.debug(value, 'filter-extract');
    for (const filter of filters) {
        const op = filter_types_1.FilterOperatorsDef[operator];
        if (filter.operators.indexOf(op) !== -1 &&
            filter.name === attribute &&
            value.length > 0)
            return true;
    }
    return false;
};
const validateParams = (queries, filters) => {
    for (const query of queries) {
        for (const operator of stringOperators) {
            const tokens = query.split(`[${operator}]=`);
            if (tokens?.length === 2) {
                const operator = query.split('[')[1]?.split(']')[0];
                const attribute = query.split('[')[0];
                const value = query.split(']=')[1];
                if (validateArgs(operator, attribute, value, filters))
                    return true;
            }
        }
    }
    throw new common_1.BadRequestException(`Filtros inválidos faltam parâmetros na composição da url`);
};
const MakeFilter = (queries, filters) => {
    const queryFilter = {};
    const relationFilters = [];
    for (const query of queries) {
        for (const filter of filters) {
            if (query.indexOf(filter.name) >= 0) {
                const strOperator = query.split('[')[1]?.split(']')[0];
                const operator = filter_types_1.FilterOperatorsDef[strOperator];
                const attribute = query.split('[')[0];
                const value = query.split(']=')[1];
                if (filter.isRelation) {
                    relationFilters.push({
                        alias: filter.name,
                        relationPath: filter.relationPath,
                        operator: strOperator,
                        value: value,
                    });
                }
                else {
                    const propertyName = filter.propertyKey || attribute;
                    switch (operator) {
                        case filter_types_1.FilterOperatorsDef.eq:
                            queryFilter[propertyName] = value;
                            break;
                        case filter_types_1.FilterOperatorsDef.like:
                            queryFilter[propertyName] = {
                                [filterOperators.get(strOperator)]: `${value}%`,
                            };
                            break;
                        case filter_types_1.FilterOperatorsDef.between:
                            queryFilter[propertyName] = {
                                [filterOperators.get(strOperator)]: value,
                            };
                            break;
                        case filter_types_1.FilterOperatorsDef.gte:
                        case filter_types_1.FilterOperatorsDef.lte:
                            queryFilter[propertyName] = {
                                [filterOperators.get(strOperator)]: value,
                            };
                            break;
                        case filter_types_1.FilterOperatorsDef.in:
                            queryFilter[propertyName] = {
                                [filterOperators.get(strOperator)]: `(${value})`,
                            };
                            break;
                    }
                }
            }
        }
    }
    return { queryFilter, relationFilters };
};
const extractLimit = (urlOfIntersct) => {
    if (urlOfIntersct.indexOf('limit=') >= 0) {
        let limit = urlOfIntersct.split('limit=');
        if (!limit)
            return;
        limit = limit[1].split('&');
        return +limit[0];
    }
    return;
};
const extractOffset = (urlOfIntersct) => {
    if (urlOfIntersct.indexOf('offset=') >= 0) {
        let offset = urlOfIntersct.split('offset=');
        if (!offset)
            return;
        offset = offset[1].split('&');
        return +offset[0];
    }
    return;
};
const extractOrdenation = (urlOfIntersct, filters) => {
    const orderMatch = urlOfIntersct.match(/order\[([^\]]+)\]=([^&]*)/);
    if (orderMatch) {
        const filterName = orderMatch[1];
        const direction = orderMatch[2].toLowerCase();
        if (direction === 'asc' || direction === 'desc') {
            const filter = filters.find(f => f.name === filterName);
            const propertyName = filter?.propertyKey || filterName;
            return { [propertyName]: direction.toUpperCase() };
        }
    }
    return;
};
const extractSearch = (urlOfIntersct) => {
    if (urlOfIntersct.indexOf('&search=') >= 0) {
        let search = urlOfIntersct.split('search=');
        if (!search)
            return;
        search = search[1].split('&');
        return decodeURIComponent(search[0]);
    }
    return;
};
exports.FilterExtractor = (0, common_1.createParamDecorator)((target, req) => {
    const className = target.name;
    const originalUrl = decodeURI(req.args[0].originalUrl);
    if (!originalUrl)
        return;
    const urlOfIntersct = originalUrl?.split('?')[1];
    if (!urlOfIntersct || urlOfIntersct.length === 0)
        return;
    const take = extractLimit(urlOfIntersct);
    const skip = extractOffset(urlOfIntersct);
    const search = extractSearch(urlOfIntersct);
    let queries = urlOfIntersct.split('&');
    queries = queries.filter((query) => !['limit', 'offset', 'order', 'search'].some((keyword) => query.includes(keyword)));
    const filters = [
        ...filter_generator_1.FilterGenerator.getAttributes(className),
        ...filter_generator_1.FilterGenerator.getAttributes('SystemBaseEntityFull'),
    ];
    const ordenation = extractOrdenation(urlOfIntersct, filters);
    const filter = {
        where: undefined,
        skip: undefined,
        take: undefined,
        relations: undefined,
        relationFilters: undefined,
    };
    const usedRelations = new Set();
    if (queries.length > 0) {
        validateParams(queries, filters);
        common_1.Logger.debug(className, 'target-filter');
        common_1.Logger.debug(JSON.stringify(filters), 'target-filter');
        const { queryFilter, relationFilters } = MakeFilter(queries, filters);
        filter.where = queryFilter;
        filter.relationFilters = relationFilters;
        for (const relationFilter of relationFilters) {
            const relationName = relationFilter.relationPath.split('.')[0];
            usedRelations.add(relationName);
        }
    }
    if (usedRelations.size > 0) {
        filter.relations = Array.from(usedRelations);
    }
    if (skip !== undefined)
        filter['skip'] = skip;
    if (take !== undefined)
        filter['take'] = take;
    if (ordenation !== undefined)
        filter['ordenation'] = ordenation;
    if (search !== undefined)
        filter['search'] = search;
    return filter;
});
//# sourceMappingURL=filter-extractor.decorator.js.map