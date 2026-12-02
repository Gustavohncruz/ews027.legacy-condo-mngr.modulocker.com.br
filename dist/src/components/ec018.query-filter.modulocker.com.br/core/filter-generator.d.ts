import { FilterAtrInterface } from './filter-types';
export declare class FilterGenerator {
    static filters: Map<string, FilterAtrInterface[]>;
    static addAttribute(entity: string, attribute: FilterAtrInterface): void;
    static getAttributes(entity: string): FilterAtrInterface[];
    static getFilters(entity: string): FilterAtrInterface[];
}
