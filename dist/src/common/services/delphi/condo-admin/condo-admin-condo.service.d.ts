import { DataSource } from "typeorm";
export declare class CondoAdminCondoNotFoundError extends Error {
}
export declare class CondoAdminCondoRefusedError extends Error {
}
export interface CondoAdminCondoChanges {
    site?: string;
    description?: string;
    razaoSocial?: string;
    cnpj?: string;
}
export interface CondoAdminAddressChanges {
    street?: string;
    number?: string;
    complement?: string;
    district?: string;
    zipCode?: string;
    cityId?: number;
}
export interface CondoAdminModulockerChanges {
    description?: string;
    notes?: string;
    label?: string;
    cahtaValidityMinutes?: number;
    automaticApprove?: boolean;
    offlinePickup?: boolean;
    blockHandicap?: boolean;
    latitude?: number;
    longitude?: number;
    address?: CondoAdminAddressChanges;
}
export interface CondoAdminCondoPage {
    info: {
        total: number;
        size: number;
        offset: number;
        limit: number;
    };
    data: Array<Record<string, unknown>>;
}
export declare class CondoAdminCondoService {
    private readonly dataSource;
    private static readonly MAX_PAGE;
    private static readonly CONDO_COLUMNS;
    private static readonly OWNER_COLUMNS;
    private static readonly MCM_COLUMNS;
    private static readonly ADDRESS_COLUMNS;
    constructor(dataSource: DataSource);
    cities(): Promise<Array<{
        id: number;
        name: string;
        uf: string;
    }>>;
    search(query: {
        search?: string;
        offset?: number;
        limit?: number;
    }, scopedCondoIds?: string[]): Promise<CondoAdminCondoPage>;
    find(uuid: string, scopedCondoIds?: string[]): Promise<{
        id: any;
        site: any;
        description: any;
        razaoSocial: any;
        cnpj: any;
        modulockers: any;
    }>;
    updateCondo(uuid: string, changes: CondoAdminCondoChanges, scopedCondoIds?: string[]): Promise<void>;
    updateModulocker(uuid: string, uuidMcm: string, changes: CondoAdminModulockerChanges, scopedCondoIds?: string[]): Promise<void>;
    private requireCity;
    private assignments;
    private apply;
    private findCondo;
    private scopeClause;
    private static text;
    private static cnpj;
    private static digits;
    private static flag;
    private static coordinate;
}
