import { SelectQueryBuilder } from 'typeorm';
export declare class SearchGenerator {
    static applyGoogleSearch<T>(queryBuilder: SelectQueryBuilder<T>, entityClass: any, searchText: string, alias?: string): SelectQueryBuilder<T>;
    private static hasJoin;
    static applyTextSearch<T>(queryBuilder: SelectQueryBuilder<T>, entityClass: any, searchText: string, alias?: string): SelectQueryBuilder<T>;
}
