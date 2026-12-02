export type MssqlFilterOperator = 'eq' | 'in' | 'gte' | 'lte' | 'gt' | 'lt' | 'between' | 'like';
export type MssqlFilterType = 'keyword' | 'text' | 'number' | 'date' | 'boolean' | 'enum';
export interface MssqlFilterAttribute {
    as: string;
    column: string;
    type: MssqlFilterType;
    operators: MssqlFilterOperator[];
    label?: string;
    enumValues?: Array<string | number>;
    humanize?: Record<string, string>;
    orderable?: boolean;
    orderColumn?: string;
}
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
    text?: MssqlTextColumn[];
    defaultOrder: MssqlOrderTarget;
    tiebreak: MssqlOrderTarget;
    maxLimit?: number;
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
    orders: Array<{
        attribute: string;
        label: string;
    }>;
    supportsFuzzy: false;
    supportsText: boolean;
}
