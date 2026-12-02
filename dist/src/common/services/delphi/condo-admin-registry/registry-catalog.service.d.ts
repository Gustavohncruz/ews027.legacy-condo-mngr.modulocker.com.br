import { DataSource } from "typeorm";
export declare class RegistryCatalogNotFoundError extends Error {
}
export interface RegistryCatalogItem {
    id: number | string;
    name: string;
    [extra: string]: unknown;
}
export declare class RegistryCatalogService {
    private readonly dataSource;
    private readonly catalogs;
    constructor(dataSource: DataSource);
    names(): string[];
    read(name: string): Promise<RegistryCatalogItem[]>;
    private simple;
    private cities;
    private integrators;
    private complementTypes;
    private templates;
    private boxParameters;
    private boxSizes;
    private static fixed;
    private static number;
}
