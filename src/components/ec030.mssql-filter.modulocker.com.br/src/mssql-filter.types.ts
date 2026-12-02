/**
 * O contrato de requisição é o mesmo do ec025 (`{ query, filters, not, order,
 * limit, offset }`), de propósito: a tela de busca é uma só, e o que muda por
 * baixo é o banco. Quem já fala com o `POST /delivery/search` do ews006 fala
 * com uma rota servida por este componente sem trocar uma linha.
 *
 * O que **não** existe aqui é `fuzzy`: trigram é recurso de PostgreSQL, e o
 * SQL Server não tem equivalente. O `describe()` anuncia isso, e um pedido com
 * `fuzzy: true` é recusado — em vez de ser aceito e ignorado.
 */

export type MssqlFilterOperator =
    | 'eq'
    | 'in'
    | 'gte'
    | 'lte'
    | 'gt'
    | 'lt'
    | 'between'
    | 'like';

/**
 * O mesmo vocabulário de tipo que o ec025 publica no descritor. Quem consome —
 * a tela — traduz um só formato, venha ele do Postgres ou daqui.
 */
export type MssqlFilterType =
    | 'keyword'
    | 'text'
    | 'number'
    | 'date'
    | 'boolean'
    | 'enum';

/**
 * Um atributo filtrável.
 *
 * `as` é o nome público, o que entra no corpo da requisição. `column` é a
 * expressão SQL, e vem **sempre** do catálogo declarado em código — nenhum
 * pedaço dela nasce da requisição. É essa separação que faz o compilador ser
 * seguro por construção: o cliente escolhe entre atributos que existem, nunca
 * escreve SQL.
 */
export interface MssqlFilterAttribute {
    as: string;
    column: string;
    type: MssqlFilterType;
    operators: MssqlFilterOperator[];
    label?: string;
    /** Valores aceitos quando `type` é `enum`. Fora da lista, 400. */
    enumValues?: Array<string | number>;
    /**
     * Rótulo de cada valor de enum, para a tela não mostrar o número cru do
     * banco. Mesmo campo que o descritor do ec025 publica.
     */
    humanize?: Record<string, string>;
    orderable?: boolean;
    /** Expressão de ordenação, quando difere da de filtro (ex.: ordenar pelo id e filtrar pelo uuid). */
    orderColumn?: string;
}

/**
 * Coluna que o texto livre varre.
 *
 * `number` só entra quando o texto é todo dígito — é o caso do número da
 * transação e da caixa, onde `LIKE` sobre inteiro não faz sentido e casaria
 * `1` com `1234`.
 */
export interface MssqlTextColumn {
    column: string;
    match: 'prefix' | 'contains' | 'exact' | 'number';
}

export interface MssqlOrderTarget {
    column: string;
    direction: 'asc' | 'desc';
}

export interface MssqlFilterSpec {
    attributes: MssqlFilterAttribute[];
    /** Colunas varridas pelo `query`. Sem elas, `query` é recusado. */
    text?: MssqlTextColumn[];
    /** Ordem aplicada quando a requisição não pede nenhuma. */
    defaultOrder: MssqlOrderTarget;
    /**
     * Desempate obrigatório, e é o que torna a paginação confiável:
     * `OFFSET/FETCH` exige ordem total, e coluna com valor repetido faz a mesma
     * linha aparecer em duas páginas ou em nenhuma. Tem de ser única e não nula.
     */
    tiebreak: MssqlOrderTarget;
    /** Teto de itens por página. Padrão 200. */
    maxLimit?: number;
    /** Página quando a requisição não pede tamanho. Padrão 20. */
    defaultLimit?: number;
}

export interface FilterClause {
    attribute: string;
    operator: MssqlFilterOperator;
    value: unknown;
}

export interface SearchOrder {
    attribute: string;
    direction?: 'asc' | 'desc';
}

export interface MssqlSearchRequest {
    query?: string;
    filters?: FilterClause[];
    not?: FilterClause[];
    order?: SearchOrder;
    limit?: number;
    offset?: number;
}

/**
 * O resultado da compilação.
 *
 * `where` já vem pronto para entrar depois de um `WHERE` ou de um `AND`, e
 * nunca é vazio — sem cláusula nenhuma ele é `1 = 1`, para que quem monta a
 * consulta não precise decidir se escreve o `WHERE`.
 */
export interface CompiledFilter {
    where: string;
    params: unknown[];
    orderBy: string;
    limit: number;
    offset: number;
}

export interface DescribedFilter {
    attribute: string;
    label: string;
    type: MssqlFilterType;
    operators: MssqlFilterOperator[];
    enumValues?: Array<string | number>;
    humanize?: Record<string, string>;
    orderable: boolean;
}

export interface DescribedCatalog {
    filters: DescribedFilter[];
    orders: Array<{ attribute: string; label: string }>;
    /** A tela usa para desabilitar o controle: aqui não há busca aproximada. */
    supportsFuzzy: false;
    /** `true` quando o catálogo declara colunas de texto livre. */
    supportsText: boolean;
}
