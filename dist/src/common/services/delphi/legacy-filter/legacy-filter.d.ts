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
    order?: {
        attribute: string;
        direction?: 'asc' | 'desc';
    };
    limit?: number;
    offset?: number;
}
export declare class LegacyFilterError extends Error {
}
export interface LegacyFilterAttribute {
    as: string;
    label: string;
    type: LegacyFilterType;
    operators: LegacyFilterOperator[];
    column: string;
    enumValues?: Array<string | number>;
    humanize?: Record<string, string>;
    expand?: Record<string, number[]>;
    param?: (placeholder: string) => string;
    contains?: boolean;
    predicate?: (placeholders: string[]) => string;
    orderable?: boolean;
}
export declare class LegacySqlParams {
    readonly values: unknown[];
    add(value: unknown): string;
}
export declare class LegacyFilterCatalog {
    readonly attributes: LegacyFilterAttribute[];
    private readonly paging;
    private readonly byName;
    constructor(attributes: LegacyFilterAttribute[], paging: {
        defaultLimit: number;
        maxLimit: number;
    });
    describe(): {
        filters: {
            attribute: string;
            label: string;
            type: LegacyFilterType;
            operators: LegacyFilterOperator[];
            enumValues: (string | number)[];
            humanize: Record<string, string>;
            orderable: boolean;
        }[];
        orders: {
            attribute: string;
            label: string;
        }[];
        supportsFuzzy: false;
        supportsText: boolean;
    };
    where(request: LegacySearchRequest, params: LegacySqlParams): string;
    orderBy(order: LegacySearchRequest['order'], fallback: {
        attribute: string;
        direction: 'asc' | 'desc';
    }, tiebreak: string): string;
    limitOf(request: LegacySearchRequest): number;
    offsetOf(request: LegacySearchRequest): number;
    private clause;
    private expanded;
    private placeholder;
    private coerce;
}
export declare function escapeLike(text: string): string;
export declare function normalizeLabel(text: string): string;
export declare function labelsMatching(humanize: Record<string, string>, text: string): string[];
