import { FilterOperatorsDef } from './filter-types';
export interface FilterRelationInterface {
    alias: string;
    relationPath: string;
    operators: FilterOperatorsDef[];
    enumValues?: string[];
}
export declare const FilterRelation: (data: FilterRelationInterface) => any;
