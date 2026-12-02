import { MssqlFilterError } from './mssql-filter.error';
import {
    CompiledFilter,
    DescribedCatalog,
    FilterClause,
    MssqlFilterAttribute,
    MssqlFilterOperator,
    MssqlFilterSpec,
    MssqlSearchRequest,
    MssqlTextColumn,
    SearchOrder,
} from './mssql-filter.types';

const DEFAULT_LIMIT = 20;
const DEFAULT_MAX_LIMIT = 200;

/** Operadores que exigem lista, e quantos elementos cada um espera. */
const ARRAY_OPERATORS: Partial<Record<MssqlFilterOperator, number | null>> = {
    in: null,
    between: 2,
};

const COMPARISON: Partial<Record<MssqlFilterOperator, string>> = {
    eq: '=',
    gte: '>=',
    lte: '<=',
    gt: '>',
    lt: '<',
};

/**
 * Compilador de filtro para SQL Server.
 *
 * Recebe o mesmo corpo que o `search` do ec025 recebe e devolve `WHERE`,
 * `ORDER BY` e a lista de parâmetros posicionais (`@0`, `@1`, …) que o driver
 * do MSSQL espera. Não executa nada: quem monta o `FROM`, os `JOIN` e a
 * paginação é o serviço que conhece a consulta.
 *
 * **Nenhum valor da requisição entra no SQL.** Coluna vem do catálogo, valor
 * vai por parâmetro, atributo e operador são conferidos contra o catálogo antes
 * de qualquer coisa. Concatenar valor aqui seria abrir injeção numa base que
 * não é nossa.
 *
 * O compilador é imutável e sem estado: o mesmo objeto atende requisições
 * concorrentes, e cada `compile` devolve a sua própria lista de parâmetros.
 */
export class MssqlFilterCompiler {

    private readonly byName: Map<string, MssqlFilterAttribute>;

    constructor(private readonly spec: MssqlFilterSpec) {

        this.byName = new Map(spec.attributes.map((attribute) => [attribute.as, attribute]));

        if (this.byName.size !== spec.attributes.length)
            throw new MssqlFilterError('Catálogo com atributo repetido');
    }

    /** O catálogo, como a tela precisa dele para montar os controles. */
    describe(): DescribedCatalog {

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

    /**
     * @param request o corpo da busca, como chegou do cliente
     * @param seedParams parâmetros que a consulta já usa antes do filtro (o
     *        escopo do condomínio, tipicamente). Os placeholders do filtro
     *        continuam a numeração a partir daí, e a lista devolvida é a
     *        completa — a do chamador incluída.
     */
    compile(request: MssqlSearchRequest, seedParams: unknown[] = []): CompiledFilter {

        if ((request as { fuzzy?: unknown })?.fuzzy)
            throw new MssqlFilterError(
                'Busca aproximada não existe nesta base; envie `query` sem `fuzzy`',
            );

        const params = [...seedParams];
        const clauses: string[] = [];

        const text = this.compileText(request.query, params);
        if (text) clauses.push(text);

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

    /**
     * Texto livre: um `OR` sobre as colunas declaradas.
     *
     * As colunas numéricas só entram quando o texto é todo dígito. Sem isso,
     * `LIKE` sobre inteiro casaria `1` com `1234` e o número da encomenda
     * deixaria de identificar uma encomenda.
     */
    private compileText(query: string | undefined, params: unknown[]): string | null {

        const text = String(query ?? '').trim();
        if (!text) return null;

        const columns = this.spec.text ?? [];

        if (!columns.length)
            throw new MssqlFilterError('Busca por texto não está disponível nesta listagem');

        const numeric = /^\d+$/.test(text);
        const parts: string[] = [];

        for (const column of columns) {
            const part = this.compileTextColumn(column, text, numeric, params);
            if (part) parts.push(part);
        }

        // Texto que só casaria com coluna numérica, sendo ele não numérico:
        // recusar seria pior que devolver nada, porque o cliente não tem como
        // saber. Um predicado falso mantém a página vazia e a contagem coerente.
        if (!parts.length) return '1 = 0';

        return `(${parts.join(' OR ')})`;
    }

    private compileTextColumn(
        column: MssqlTextColumn,
        text: string,
        numeric: boolean,
        params: unknown[],
    ): string | null {

        if (column.match === 'number') {
            if (!numeric) return null;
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

    private compileClause(clause: FilterClause, params: unknown[]): string {

        const attribute = this.byName.get(String(clause?.attribute ?? ''));

        if (!attribute)
            throw new MssqlFilterError(
                `Atributo não filtrável: ${clause?.attribute}. Filtráveis: `
                + `${[...this.byName.keys()].join(', ')}`,
            );

        const operator = clause?.operator;

        if (!attribute.operators.includes(operator))
            throw new MssqlFilterError(
                `Operador ${operator} não vale para ${attribute.as}. Aceitos: `
                + `${attribute.operators.join(', ')}`,
            );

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

    private compileArrayClause(
        attribute: MssqlFilterAttribute,
        operator: MssqlFilterOperator,
        raw: unknown,
        expected: number | null,
        params: unknown[],
    ): string {

        if (!Array.isArray(raw) || raw.length === 0)
            throw new MssqlFilterError(`${attribute.as} com ${operator} espera uma lista de valores`);

        if (expected !== null && raw.length !== expected)
            throw new MssqlFilterError(
                `${attribute.as} com ${operator} espera ${expected} valores, recebeu ${raw.length}`,
            );

        const placeholders = raw.map((item) => {
            params.push(this.coerce(attribute, item));
            return `@${params.length - 1}`;
        });

        return operator === 'between'
            ? `${attribute.column} BETWEEN ${placeholders[0]} AND ${placeholders[1]}`
            : `${attribute.column} IN (${placeholders.join(', ')})`;
    }

    /**
     * O valor, no tipo que a coluna tem.
     *
     * A coerção é o que impede um texto de chegar a uma coluna `int` e o driver
     * decidir sozinho o que fazer com ele. Valor que não converte é 400, e não
     * uma consulta que não casa com nada — são coisas diferentes para quem usa
     * a tela.
     */
    private coerce(attribute: MssqlFilterAttribute, raw: unknown): unknown {

        if (raw === null || raw === undefined)
            throw new MssqlFilterError(`${attribute.as} não aceita valor vazio`);

        switch (attribute.type) {

            case 'number': {
                const value = Number(raw);
                if (!Number.isFinite(value))
                    throw new MssqlFilterError(`${attribute.as} espera número, recebeu "${raw}"`);
                return value;
            }

            case 'date': {
                const value = raw instanceof Date ? raw : new Date(String(raw));
                if (Number.isNaN(value.getTime()))
                    throw new MssqlFilterError(`${attribute.as} espera data, recebeu "${raw}"`);
                return value;
            }

            case 'boolean': {
                if (typeof raw === 'boolean') return raw;
                const text = String(raw).toLowerCase();
                if (text === 'true' || text === '1') return true;
                if (text === 'false' || text === '0') return false;
                throw new MssqlFilterError(`${attribute.as} espera booleano, recebeu "${raw}"`);
            }

            case 'enum': {
                const accepted = attribute.enumValues ?? [];
                const value = typeof accepted[0] === 'number' ? Number(raw) : String(raw);
                if (!accepted.some((item) => item === value))
                    throw new MssqlFilterError(
                        `${attribute.as} não aceita "${raw}". Valores: ${accepted.join(', ')}`,
                    );
                return value;
            }

            default:
                return String(raw);
        }
    }

    /**
     * A ordem pedida, sempre com o desempate atrás.
     *
     * O desempate não é opcional nem quando a ordem pedida parece única: é ele
     * que garante ordem total para o `OFFSET/FETCH`, e sem ele a paginação
     * repete ou perde linha em coluna com valor empatado.
     */
    private compileOrder(order: SearchOrder | undefined): string {

        const tiebreak = `${this.spec.tiebreak.column} ${MssqlFilterCompiler.direction(this.spec.tiebreak.direction)}`;

        if (!order?.attribute) {
            const fallback = `${this.spec.defaultOrder.column} ${MssqlFilterCompiler.direction(this.spec.defaultOrder.direction)}`;
            return fallback === tiebreak ? tiebreak : `${fallback}, ${tiebreak}`;
        }

        const attribute = this.byName.get(order.attribute);

        if (!attribute?.orderable)
            throw new MssqlFilterError(
                `Não é possível ordenar por ${order.attribute}. Ordenáveis: `
                + `${this.spec.attributes.filter((item) => item.orderable).map((item) => item.as).join(', ')}`,
            );

        const column = attribute.orderColumn ?? attribute.column;

        return `${column} ${MssqlFilterCompiler.direction(order.direction)}, ${tiebreak}`;
    }

    private resolveLimit(raw: number | undefined): number {

        const max = this.spec.maxLimit ?? DEFAULT_MAX_LIMIT;
        const value = Math.trunc(Number(raw));

        if (!Number.isFinite(value) || value <= 0)
            return Math.min(this.spec.defaultLimit ?? DEFAULT_LIMIT, max);

        return Math.min(value, max);
    }

    private resolveOffset(raw: number | undefined): number {

        const value = Math.trunc(Number(raw));

        return Number.isFinite(value) && value > 0 ? value : 0;
    }

    private static direction(raw: string | undefined): 'ASC' | 'DESC' {
        return String(raw).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    }

    /**
     * `%`, `_` e `[` são curingas do `LIKE`. Sem escapar, quem digita `%` na
     * busca varre a tabela inteira, e quem digita `[` recebe erro de sintaxe do
     * driver. A contrabarra é o `ESCAPE` declarado em toda cláusula gerada.
     */
    private static escapeLike(text: string): string {
        return text.replace(/[\\%_[]/g, (match) => `\\${match}`);
    }
}
