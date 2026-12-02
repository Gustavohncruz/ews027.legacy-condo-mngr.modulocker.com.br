import { FilterDTO } from "src/components/ec004.filter.modulocker.com.br/filter.dto";
import { AccountTypes } from "../ec010.types.modulocker.com.br/account/account-types.enum";
export declare enum FilterOperators {
    EQUAL = "eq",
    LTE = "lte",
    GTE = "gte",
    LIKE = "like",
    NOT_EQUAL = "neq",
    REL = "rel",
    BETWEEN = "bet",
    IN = "in",
    SEARCH = "search"
}
export declare enum FilterType {
    STRING = "string",
    DATE = "date",
    BOOLEAN = "boolean",
    ENUM = "enum",
    NUMBER = "number"
}
export declare class FilterArg {
    attribute: string;
    operator: FilterOperators;
    value: string;
    type: any;
    isRelation: boolean;
    entityRelation?: any;
    isSearch: boolean;
    searchAttributes: string[];
    enumTransform?: any;
}
export interface UrlSubFilter {
    path: string;
    showAttribute: string;
    useAttribute: string;
}
export declare class FilterPair {
    isLink?: boolean;
    show?: boolean;
    subFilterSettings?: UrlSubFilter;
    isRelation?: boolean;
    entityRelation?: any;
    attribute?: string;
    alias?: string;
    label?: string;
    type?: FilterType;
    enum?: any;
    enumLabels?: any;
    enumTransform?: any;
    operators?: FilterOperators[];
    isSearch?: boolean;
    searchAttributes?: string[];
    hide?: boolean;
}
export declare enum Ordenation {
    asc = "asc",
    desc = "desc"
}
export declare class OrderPair {
    attribute: string;
    label: string;
    ordenation: Ordenation;
}
export interface FilterQuery {
    attribute: string;
    label: string;
    operators: FilterOperators[];
    type: string;
    enumValues: string[];
}
export interface FilterSettings {
    orders: OrderPair[];
    filters: FilterQuery[];
}
export interface FilterExporReplaceEnum {
    enum: any;
    enumValue: any;
    label: string;
}
export interface FilterExportColumn {
    attribute: string;
    header?: string;
    default?: string;
    replaceEnum?: FilterExporReplaceEnum[];
    expand?: boolean;
    remap?: string;
    scale?: number;
    excelFormat?: string;
}
export declare abstract class FilterModel {
    protected url_args: string[];
    protected limit: number;
    protected offset: number;
    protected order: any;
    constructor(url_args?: string[], limit?: number, offset?: number, order?: any);
    protected decoded_args: FilterArg[];
    abstract getClass(): string;
    getColumnsToExport(): FilterExportColumn[];
    getWorksheetName(): string;
    getFilters(type?: AccountTypes): FilterPair[];
    getOrders(type?: AccountTypes): OrderPair[];
    getFilterQuery(type?: AccountTypes): FilterSettings;
    private strToFilterOperators;
    private extract_url_args;
    private check_single_filter;
    validate_filter(account: AccountTypes): boolean;
    makeFilter(): FilterDTO;
    private setWhereRelation;
    private mergeObjects;
    private transformValueToEnum;
    private setWhere;
}
