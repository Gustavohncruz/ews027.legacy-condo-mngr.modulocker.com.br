/**
 * O filtro das listagens do legado, escrito direto sobre as tabelas do Delphi.
 *
 * O corpo da requisição é o mesmo do `POST /delivery/search` do ews006
 * (`{ query, filters, not, order, limit, offset }`) e o `GET filters` publica o
 * mesmo descritor: a tela é uma só. O que fica aqui é só a parte comum —
 * validar atributo, operador e valor contra o catálogo, e escrever a cláusula
 * com o valor por parâmetro. Cada listagem monta o próprio `FROM` e a própria
 * busca livre, porque é ali que mora o custo da consulta.
 *
 * A expressão SQL de cada atributo vem **sempre** do catálogo declarado em
 * código; a requisição só escolhe entre atributos que existem.
 */

export type LegacyFilterOperator = 'eq' | 'in' | 'gte' | 'lte' | 'gt' | 'lt' | 'between' | 'like';

export type LegacyFilterType = 'keyword' | 'text' | 'number' | 'date' | 'boolean' | 'enum';

export interface LegacyFilterClause {
    attribute: string;
    operator: LegacyFilterOperator;
    value: unknown;
}

export interface LegacySearchRequest {
    query?: string;
    filters?: LegacyFilterClause[];
    not?: LegacyFilterClause[];
    order?: { attribute: string; direction?: 'asc' | 'desc' };
    limit?: number;
    offset?: number;
}

/** Pedido inválido contra o catálogo: vira 400 no controller. */
export class LegacyFilterError extends Error {}

export interface LegacyFilterAttribute {
    as: string;
    label: string;
    type: LegacyFilterType;
    operators: LegacyFilterOperator[];
    /** Expressão SQL do atributo. */
    column: string;
    enumValues?: Array<string | number>;
    humanize?: Record<string, string>;
    /**
     * Valor de enum que vale por vários códigos do legado — o estado da tela,
     * que agrupa os `STTRANSACAO`. `eq` e `in` viram `IN` da união.
     */
    expand?: Record<string, number[]>;
    /** Como o parâmetro entra na comparação; o uuid, por exemplo, por `TRY_CONVERT`. */
    param?: (placeholder: string) => string;
    /** `like` casa no meio do texto, e não só no começo. */
    contains?: boolean;
    /**
     * A cláusula inteira, quando comparar a coluna não é o caminho barato — a
     * porta, por exemplo, sai antes pelo índice de `MLBOX.TAG`. Recebe os
     * parâmetros já colocados: um para `eq` e `like`, a lista para `in`.
     */
    predicate?: (placeholders: string[]) => string;
    orderable?: boolean;
}

/** Os parâmetros posicionais da consulta (`@0`, `@1`...), na ordem em que entram. */
export class LegacySqlParams {

    readonly values: unknown[] = [];

    add(value: unknown): string {
        this.values.push(value);
        return `@${this.values.length - 1}`;
    }
}

const COMPARISON: Partial<Record<LegacyFilterOperator, string>> = {
    eq: '=', gte: '>=', lte: '<=', gt: '>', lt: '<',
};

export class LegacyFilterCatalog {

    private readonly byName: Map<string, LegacyFilterAttribute>;

    constructor(
        readonly attributes: LegacyFilterAttribute[],
        private readonly paging: { defaultLimit: number; maxLimit: number },
    ) {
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
            supportsFuzzy: false as const,
            supportsText: true,
        };
    }

    /** `filters` e `not` conjugados por `AND`; sem cláusula nenhuma, `1 = 1`. */
    where(request: LegacySearchRequest, params: LegacySqlParams): string {

        if ((request as { fuzzy?: unknown })?.fuzzy)
            throw new LegacyFilterError('Busca aproximada não existe nesta base; envie `query` sem `fuzzy`');

        const clauses = [
            ...(request?.filters ?? []).map((clause) => this.clause(clause, params)),
            ...(request?.not ?? []).map((clause) => `NOT (${this.clause(clause, params)})`),
        ];

        return clauses.length ? clauses.join(' AND ') : '1 = 1';
    }

    /** A ordem pedida, ou a padrão, sempre seguida do desempate. */
    orderBy(
        order: LegacySearchRequest['order'],
        fallback: { attribute: string; direction: 'asc' | 'desc' },
        tiebreak: string,
    ): string {

        const requested = order?.attribute ? order : fallback;
        const attribute = this.byName.get(requested.attribute);

        if (!attribute?.orderable)
            throw new LegacyFilterError(
                `Ordenação não disponível: ${requested.attribute}. Ordenáveis: `
                + `${this.attributes.filter((item) => item.orderable).map((item) => item.as).join(', ')}`,
            );

        const direction = (requested.direction ?? 'asc') === 'desc' ? 'DESC' : 'ASC';

        return `${attribute.column} ${direction}, ${tiebreak}`;
    }

    limitOf(request: LegacySearchRequest): number {

        const limit = Number(request?.limit ?? this.paging.defaultLimit);

        return Number.isInteger(limit) && limit > 0
            ? Math.min(limit, this.paging.maxLimit)
            : this.paging.defaultLimit;
    }

    offsetOf(request: LegacySearchRequest): number {

        const offset = Number(request?.offset ?? 0);

        return Number.isInteger(offset) && offset > 0 ? offset : 0;
    }

    private clause(clause: LegacyFilterClause, params: LegacySqlParams): string {

        const attribute = this.byName.get(String(clause?.attribute ?? ''));

        if (!attribute)
            throw new LegacyFilterError(
                `Atributo não filtrável: ${clause?.attribute}. Filtráveis: ${[...this.byName.keys()].join(', ')}`,
            );

        const operator = clause?.operator;

        if (!attribute.operators.includes(operator))
            throw new LegacyFilterError(
                `Operador ${operator} não vale para ${attribute.as}. Aceitos: ${attribute.operators.join(', ')}`,
            );

        if (operator === 'in' || operator === 'between') {

            const values = clause.value;

            if (!Array.isArray(values) || values.length === 0)
                throw new LegacyFilterError(`${attribute.as} com ${operator} espera uma lista de valores`);

            if (operator === 'between' && values.length !== 2)
                throw new LegacyFilterError(`${attribute.as} com between espera 2 valores, recebeu ${values.length}`);

            const coerced = values.map((value) => this.coerce(attribute, value));

            if (attribute.expand) return this.expanded(attribute, coerced, params);

            const placeholders = coerced.map((value) => this.placeholder(attribute, value, params));

            if (attribute.predicate && operator === 'in') return attribute.predicate(placeholders);

            return operator === 'between'
                ? `${attribute.column} BETWEEN ${placeholders[0]} AND ${placeholders[1]}`
                : `${attribute.column} IN (${placeholders.join(', ')})`;
        }

        const value = this.coerce(attribute, clause.value);

        if (attribute.expand) return this.expanded(attribute, [value], params);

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

    private expanded(attribute: LegacyFilterAttribute, values: unknown[], params: LegacySqlParams): string {

        const codes = [...new Set(values.flatMap((value) => attribute.expand[String(value)] ?? []))];

        return `${attribute.column} IN (${codes.map((code) => params.add(code)).join(', ')})`;
    }

    private placeholder(attribute: LegacyFilterAttribute, value: unknown, params: LegacySqlParams): string {

        const placeholder = params.add(value);

        return attribute.param ? attribute.param(placeholder) : placeholder;
    }

    private coerce(attribute: LegacyFilterAttribute, raw: unknown): unknown {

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
                if (typeof raw === 'boolean') return raw ? 1 : 0;
                const text = String(raw).toLowerCase();
                if (text === 'true' || text === '1') return 1;
                if (text === 'false' || text === '0') return 0;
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

export function escapeLike(text: string): string {
    return text.replace(/[\\%_[]/g, (char) => `\\${char}`);
}

/** Minúsculo e sem acento, para casar o texto digitado com um rótulo da tela. */
export function normalizeLabel(text: string): string {
    return String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Os valores de enum cujo rótulo contém o texto digitado. */
export function labelsMatching(humanize: Record<string, string>, text: string): string[] {

    const wanted = normalizeLabel(text);

    if (wanted.length < 3) return [];

    return Object.entries(humanize)
        .filter(([, label]) => normalizeLabel(label).includes(wanted))
        .map(([value]) => value);
}
