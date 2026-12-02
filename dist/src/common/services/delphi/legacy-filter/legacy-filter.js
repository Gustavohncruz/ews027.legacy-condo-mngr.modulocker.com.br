"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyFilterCatalog = exports.LegacySqlParams = exports.LegacyFilterError = void 0;
exports.escapeLike = escapeLike;
exports.normalizeLabel = normalizeLabel;
exports.labelsMatching = labelsMatching;
class LegacyFilterError extends Error {
}
exports.LegacyFilterError = LegacyFilterError;
class LegacySqlParams {
    constructor() {
        this.values = [];
    }
    add(value) {
        this.values.push(value);
        return `@${this.values.length - 1}`;
    }
}
exports.LegacySqlParams = LegacySqlParams;
const COMPARISON = {
    eq: '=', gte: '>=', lte: '<=', gt: '>', lt: '<',
};
class LegacyFilterCatalog {
    constructor(attributes, paging) {
        this.attributes = attributes;
        this.paging = paging;
        this.byName = new Map(attributes.map((attribute) => [attribute.as, attribute]));
    }
    describe() {
        const filters = this.attributes.map((attribute) => ({
            attribute: attribute.as,
            label: attribute.label,
            type: attribute.type,
            operators: attribute.operators,
            enumValues: attribute.enumValues,
            humanize: attribute.humanize,
            orderable: attribute.orderable === true,
        }));
        return {
            filters,
            orders: filters
                .filter((filter) => filter.orderable)
                .map((filter) => ({ attribute: filter.attribute, label: filter.label })),
            supportsFuzzy: false,
            supportsText: true,
        };
    }
    where(request, params) {
        if (request?.fuzzy)
            throw new LegacyFilterError('Busca aproximada não existe nesta base; envie `query` sem `fuzzy`');
        const clauses = [
            ...(request?.filters ?? []).map((clause) => this.clause(clause, params)),
            ...(request?.not ?? []).map((clause) => `NOT (${this.clause(clause, params)})`),
        ];
        return clauses.length ? clauses.join(' AND ') : '1 = 1';
    }
    orderBy(order, fallback, tiebreak) {
        const requested = order?.attribute ? order : fallback;
        const attribute = this.byName.get(requested.attribute);
        if (!attribute?.orderable)
            throw new LegacyFilterError(`Ordenação não disponível: ${requested.attribute}. Ordenáveis: `
                + `${this.attributes.filter((item) => item.orderable).map((item) => item.as).join(', ')}`);
        const direction = (requested.direction ?? 'asc') === 'desc' ? 'DESC' : 'ASC';
        return `${attribute.column} ${direction}, ${tiebreak}`;
    }
    limitOf(request) {
        const limit = Number(request?.limit ?? this.paging.defaultLimit);
        return Number.isInteger(limit) && limit > 0
            ? Math.min(limit, this.paging.maxLimit)
            : this.paging.defaultLimit;
    }
    offsetOf(request) {
        const offset = Number(request?.offset ?? 0);
        return Number.isInteger(offset) && offset > 0 ? offset : 0;
    }
    clause(clause, params) {
        const attribute = this.byName.get(String(clause?.attribute ?? ''));
        if (!attribute)
            throw new LegacyFilterError(`Atributo não filtrável: ${clause?.attribute}. Filtráveis: ${[...this.byName.keys()].join(', ')}`);
        const operator = clause?.operator;
        if (!attribute.operators.includes(operator))
            throw new LegacyFilterError(`Operador ${operator} não vale para ${attribute.as}. Aceitos: ${attribute.operators.join(', ')}`);
        if (operator === 'in' || operator === 'between') {
            const values = clause.value;
            if (!Array.isArray(values) || values.length === 0)
                throw new LegacyFilterError(`${attribute.as} com ${operator} espera uma lista de valores`);
            if (operator === 'between' && values.length !== 2)
                throw new LegacyFilterError(`${attribute.as} com between espera 2 valores, recebeu ${values.length}`);
            const coerced = values.map((value) => this.coerce(attribute, value));
            if (attribute.expand)
                return this.expanded(attribute, coerced, params);
            const placeholders = coerced.map((value) => this.placeholder(attribute, value, params));
            if (attribute.predicate && operator === 'in')
                return attribute.predicate(placeholders);
            return operator === 'between'
                ? `${attribute.column} BETWEEN ${placeholders[0]} AND ${placeholders[1]}`
                : `${attribute.column} IN (${placeholders.join(', ')})`;
        }
        const value = this.coerce(attribute, clause.value);
        if (attribute.expand)
            return this.expanded(attribute, [value], params);
        if (operator === 'like') {
            const escaped = escapeLike(String(value));
            const pattern = params.add(attribute.contains ? `%${escaped}%` : `${escaped}%`);
            return attribute.predicate
                ? attribute.predicate([pattern])
                : `${attribute.column} LIKE ${pattern} ESCAPE '\\'`;
        }
        if (attribute.predicate && operator === 'eq')
            return attribute.predicate([this.placeholder(attribute, value, params)]);
        return `${attribute.column} ${COMPARISON[operator]} ${this.placeholder(attribute, value, params)}`;
    }
    expanded(attribute, values, params) {
        const codes = [...new Set(values.flatMap((value) => attribute.expand[String(value)] ?? []))];
        return `${attribute.column} IN (${codes.map((code) => params.add(code)).join(', ')})`;
    }
    placeholder(attribute, value, params) {
        const placeholder = params.add(value);
        return attribute.param ? attribute.param(placeholder) : placeholder;
    }
    coerce(attribute, raw) {
        if (raw === null || raw === undefined || raw === '')
            throw new LegacyFilterError(`${attribute.as} não aceita valor vazio`);
        switch (attribute.type) {
            case 'number': {
                const value = Number(raw);
                if (!Number.isFinite(value))
                    throw new LegacyFilterError(`${attribute.as} espera número, recebeu "${raw}"`);
                return value;
            }
            case 'date': {
                const value = raw instanceof Date ? raw : new Date(String(raw));
                if (Number.isNaN(value.getTime()))
                    throw new LegacyFilterError(`${attribute.as} espera data, recebeu "${raw}"`);
                return value;
            }
            case 'boolean': {
                if (typeof raw === 'boolean')
                    return raw ? 1 : 0;
                const text = String(raw).toLowerCase();
                if (text === 'true' || text === '1')
                    return 1;
                if (text === 'false' || text === '0')
                    return 0;
                throw new LegacyFilterError(`${attribute.as} espera booleano, recebeu "${raw}"`);
            }
            case 'enum': {
                const accepted = attribute.enumValues ?? [];
                const value = typeof accepted[0] === 'number' ? Number(raw) : String(raw);
                if (!accepted.some((item) => item === value))
                    throw new LegacyFilterError(`${attribute.as} não aceita "${raw}". Valores: ${accepted.join(', ')}`);
                return value;
            }
            default:
                return String(raw);
        }
    }
}
exports.LegacyFilterCatalog = LegacyFilterCatalog;
function escapeLike(text) {
    return text.replace(/[\\%_[]/g, (char) => `\\${char}`);
}
function normalizeLabel(text) {
    return String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
function labelsMatching(humanize, text) {
    const wanted = normalizeLabel(text);
    if (wanted.length < 3)
        return [];
    return Object.entries(humanize)
        .filter(([, label]) => normalizeLabel(label).includes(wanted))
        .map(([value]) => value);
}
//# sourceMappingURL=legacy-filter.js.map