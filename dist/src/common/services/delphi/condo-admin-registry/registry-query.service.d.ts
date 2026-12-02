import { DataSource } from "typeorm";
export declare class RegistryModulockerNotFoundError extends Error {
}
export interface RegistryPage {
    info: {
        total: number;
        size: number;
        offset: number;
        limit: number;
    };
    data: Array<Record<string, unknown>>;
}
export declare class RegistryQueryService {
    private readonly dataSource;
    private static readonly MAX_PAGE;
    constructor(dataSource: DataSource);
    search(query: {
        search?: string;
        offset?: number;
        limit?: number;
    }): Promise<RegistryPage>;
    find(uuid: string): Promise<Record<string, unknown>>;
    notifications(uuid: string, search?: string): Promise<Array<Record<string, unknown>>>;
    private findMcm;
    static groupOfMcm(idMcm: string): string;
    private static boxView;
    private static ref;
    private static number;
}
