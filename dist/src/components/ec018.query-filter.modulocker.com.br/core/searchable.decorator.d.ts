export declare enum SearchColumnType {
    TEXT = "text",
    NUMERIC = "numeric",
    ENUM = "enum",
    RELATION = "relation",
    DATE = "date"
}
export interface SearchableColumn {
    name: string;
    type: SearchColumnType;
    relationConfig?: {
        relation: string;
        field: string;
    };
    enumObject?: any;
}
export declare const SEARCHABLE_METADATA_KEY = "searchable_columns";
export declare function Searchable(columns: SearchableColumn[]): ClassDecorator;
export declare function getSearchableColumns(target: any): SearchableColumn[] | undefined;
