"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MssqlFilterCompiler = void 0;
const mssql_filter_error_1 = require("./mssql-filter.error");
const DEFAULT_LIMIT = 20;
const DEFAULT_MAX_LIMIT = 200;
const ARRAY_OPERATORS = {
    in: null,
    between: 2,
};
const COMPARISON = {
    eq: '=',
    gte: '>=',
    lte: '<=',
    gt: '>',
    lt: '<',
};
class MssqlFilterCompiler {
    constructor(spec) {
        this.spec = spec;
        this.byName = new Map(spec.attributes.map((attribute) => [attribute.as, attribute]));
        if (this.byName.size !== spec.attributes.length)
            throw new mssql_filter_error_1.MssqlFilterError('Catálogo com atributo repetido');
    }
    describe() {
        const filters = this.spec.attributes.map((attribute) => ({
            attribute: attribute.as,
            label: attribute.label ?? attribute.as,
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
            supportsText: (this.spec.text?.length ?? 0) > 0,
        };
    }
    compile(request, seedParams = []) {
        if (request?.fuzzy)
            throw new mssql_filter_error_1.MssqlFilterError('Busca aproximada não existe nesta base; envie `query` sem `fuzzy`');
        const params = [...seedParams];
        const clauses = [];
        const text = this.compileText(request.query, params);
        if (text)
            clauses.push(text);
        for (const clause of request.filters ?? [])
            clauses.push(this.compileClause(clause, params));
        for (const clause of request.not ?? [])
            clauses.push(`NOT (${this.compileClause(clause, params)})`);
        return {
            where: clauses.length ? clauses.join(' AND ') : '1 = 1',
            params,
            orderBy: this.compileOrder(request.order),
            limit: this.resolveLimit(request.limit),
            offset: this.resolveOffset(request.offset),
        };
    }
    compileText(query, params) {
        const text = String(query ?? '').trim();
        if (!text)
            return null;
        const columns = this.spec.text ?? [];
        if (!columns.length)
            throw new mssql_filter_error_1.MssqlFilterError('Busca por texto não está disponível nesta listagem');
        const numeric = /^\d+$/.test(text);
        const parts = [];
        for (const column of columns) {
            const part = this.compileTextColumn(column, text, numeric, params);
            if (part)
                parts.push(part);
        }
        if (!parts.length)
            return '1 = 0';
        return `(${parts.join(' OR ')})`;
    }
    compileTextColumn(column, text, numeric, params) {
        if (column.match === 'number') {
            if (!numeric)
                return null;
            params.push(Number(text));
            return `${column.column} = @${params.length - 1}`;
        }
        const escaped = MssqlFilterCompiler.escapeLike(text);
        const pattern = column.match === 'contains'
            ? `%${escaped}%`
            : column.match === 'exact'
                ? escaped
                : `${escaped}%`;
        params.push(pattern);
        return column.match === 'exact'
            ? `${column.column} = @${params.length - 1}`
            : `${column.column} LIKE @${params.length - 1} ESCAPE '\\'`;
    }
    compileClause(clause, params) {
        const attribute = this.byName.get(String(clause?.attribute ?? ''));
        if (!attribute)
            throw new mssql_filter_error_1.MssqlFilterError(`Atributo não filtrável: ${clause?.attribute}. Filtráveis: `
                + `${[...this.byName.keys()].join(', ')}`);
        const operator = clause?.operator;
        if (!attribute.operators.includes(operator))
            throw new mssql_filter_error_1.MssqlFilterError(`Operador ${operator} não vale para ${attribute.as}. Aceitos: `
                + `${attribute.operators.join(', ')}`);
        const expected = ARRAY_OPERATORS[operator];
        if (expected !== undefined)
            return this.compileArrayClause(attribute, operator, clause.value, expected, params);
        const value = this.coerce(attribute, clause.value);
        if (operator === 'like') {
            params.push(`${MssqlFilterCompiler.escapeLike(String(value))}%`);
            return `${attribute.column} LIKE @${params.length - 1} ESCAPE '\\'`;
        }
        params.push(value);
        return `${attribute.column} ${COMPARISON[operator]} @${params.length - 1}`;
    }
    compileArrayClause(attribute, operator, raw, expected, params) {
        if (!Array.isArray(raw) || raw.length === 0)
            throw new mssql_filter_error_1.MssqlFilterError(`${attribute.as} com ${operator} espera uma lista de valores`);
        if (expected !== null && raw.length !== expected)
            throw new mssql_filter_error_1.MssqlFilterError(`${attribute.as} com ${operator} espera ${expected} valores, recebeu ${raw.length}`);
        const placeholders = raw.map((item) => {
            params.push(this.coerce(attribute, item));
            return `@${params.length - 1}`;
        });
        return operator === 'between'
            ? `${attribute.column} BETWEEN ${placeholders[0]} AND ${placeholders[1]}`
            : `${attribute.column} IN (${placeholders.join(', ')})`;
    }
    coerce(attribute, raw) {
        if (raw === null || raw === undefined)
            throw new mssql_filter_error_1.MssqlFilterError(`${attribute.as} não aceita valor vazio`);
        switch (attribute.type) {
            case 'number': {
                const value = Number(raw);
                if (!Number.isFinite(value))
                    throw new mssql_filter_error_1.MssqlFilterError(`${attribute.as} espera número, recebeu "${raw}"`);
                return value;
            }
            case 'date': {
                const value = raw instanceof Date ? raw : new Date(String(raw));
                if (Number.isNaN(value.getTime()))
                    throw new mssql_filter_error_1.MssqlFilterError(`${attribute.as} espera data, recebeu "${raw}"`);
                return value;
            }
            case 'boolean': {
                if (typeof raw === 'boolean')
                    return raw;
                const text = String(raw).toLowerCase();
                if (text === 'true' || text === '1')
                    return true;
                if (text === 'false' || text === '0')
                    return false;
                throw new mssql_filter_error_1.MssqlFilterError(`${attribute.as} espera booleano, recebeu "${raw}"`);
            }
            case 'enum': {
                const accepted = attribute.enumValues ?? [];
                const value = typeof accepted[0] === 'number' ? Number(raw) : String(raw);
                if (!accepted.some((item) => item === value))
                    throw new mssql_filter_error_1.MssqlFilterError(`${attribute.as} não aceita "${raw}". Valores: ${accepted.join(', ')}`);
                return value;
            }
            default:
                return String(raw);
        }
    }
    compileOrder(order) {
        const tiebreak = `${this.spec.tiebreak.column} ${MssqlFilterCompiler.direction(this.spec.tiebreak.direction)}`;
        if (!order?.attribute) {
            const fallback = `${this.spec.defaultOrder.column} ${MssqlFilterCompiler.direction(this.spec.defaultOrder.direction)}`;
            return fallback === tiebreak ? tiebreak : `${fallback}, ${tiebreak}`;
        }
        const attribute = this.byName.get(order.attribute);
        if (!attribute?.orderable)
            throw new mssql_filter_error_1.MssqlFilterError(`Não é possível ordenar por ${order.attribute}. Ordenáveis: `
                + `${this.spec.attributes.filter((item) => item.orderable).map((item) => item.as).join(', ')}`);
        const column = attribute.orderColumn ?? attribute.column;
        return `${column} ${MssqlFilterCompiler.direction(order.direction)}, ${tiebreak}`;
    }
    resolveLimit(raw) {
        const max = this.spec.maxLimit ?? DEFAULT_MAX_LIMIT;
        const value = Math.trunc(Number(raw));
        if (!Number.isFinite(value) || value <= 0)
            return Math.min(this.spec.defaultLimit ?? DEFAULT_LIMIT, max);
        return Math.min(value, max);
    }
    resolveOffset(raw) {
        const value = Math.trunc(Number(raw));
        return Number.isFinite(value) && value > 0 ? value : 0;
    }
    static direction(raw) {
        return String(raw).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    }
    static escapeLike(text) {
        return text.replace(/[\\%_[]/g, (match) => `\\${match}`);
    }
}
exports.MssqlFilterCompiler = MssqlFilterCompiler;
//# sourceMappingURL=mssql-filter.compiler.js.map