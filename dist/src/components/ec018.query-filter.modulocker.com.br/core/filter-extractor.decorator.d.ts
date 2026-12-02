export interface FilterData {
    where: any;
    skip: number;
    take: number;
    ordenation?: any;
    relations?: string[];
    relationFilters?: Array<{
        alias: string;
        relationPath: string;
        operator: string;
        value: string;
    }>;
    search?: string;
}
export declare const FilterExtractor: (...dataOrPipes: any[]) => ParameterDecorator;
