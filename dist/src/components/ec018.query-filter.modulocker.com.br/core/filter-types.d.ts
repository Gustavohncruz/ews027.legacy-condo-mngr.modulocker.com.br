export declare enum FilterOperatorsDef {
    eq = 0,
    like = 1,
    in = 2,
    between = 3,
    gte = 4,
    lte = 5
}
export declare enum OrdenationMode {
    asc = 0,
    desc = 1
}
export interface FilterAtrInterface {
    class?: string;
    attribute?: string;
    name: string;
    propertyKey?: string;
    operators: FilterOperatorsDef[];
    enumValues?: string[];
    relationPath?: string;
    isRelation?: boolean;
}
export declare const serializeFilterInterface: (filter: FilterAtrInterface) => {
    name: string;
    operators: string[];
    enumValues: string[];
};
export interface OrdenationInterface {
    attribute: string;
    mode: OrdenationMode;
}
export interface FilterInterface {
    name: string;
    limit?: number;
    offset?: number;
}
