import { DataSource } from "typeorm";
import { LegacySearchRequest } from "../legacy-filter/legacy-filter";
import { ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";
export declare class CondoAdminUserNotFoundError extends Error {
}
export interface CondoAdminUserPage {
    info: {
        total: number;
        size: number;
        offset: number;
        limit: number;
    };
    data: Array<Record<string, unknown>>;
}
export interface CondoAdminUserLink {
    idUsuario?: number;
    idMcm: number;
    uuidMcm: string;
    snMcm: string;
    mcmDescription: string;
    uuidInstall: string;
    condoDescription: string;
    state: number;
    admin: number;
}
export interface CondoAdminUserRecord {
    idUsuario: number;
    uuidUsuario: string;
    name: string;
    phone: string;
    cpf: string;
    email: string;
    nickname: string;
    notes: string;
    isHandicap: number;
    receiveInCommonBoxes: number;
    activated: number;
    updatedAt: Date;
    links: CondoAdminUserLink[];
}
export declare class CondoAdminUserQueryService {
    private readonly dataSource;
    private readonly dispatch;
    constructor(dataSource: DataSource, dispatch: ModulockerDispatchStatusService);
    describeFilters(): {
        defaultOrder: {
            readonly attribute: "name";
            readonly direction: "asc";
        };
        filters: {
            attribute: string;
            label: string;
            type: import("../legacy-filter/legacy-filter").LegacyFilterType;
            operators: import("../legacy-filter/legacy-filter").LegacyFilterOperator[];
            enumValues: (string | number)[];
            humanize: Record<string, string>;
            orderable: boolean;
        }[];
        orders: {
            attribute: string;
            label: string;
        }[];
        supportsFuzzy: false;
        supportsText: boolean;
    };
    search(request: LegacySearchRequest, scopedCondoIds?: string[]): Promise<CondoAdminUserPage>;
    private textClause;
    findDetailed(uuid: string, scopedCondoIds?: string[]): Promise<Record<string, unknown>>;
    findByUuid(uuid: string, scopedCondoIds?: string[]): Promise<CondoAdminUserRecord>;
    private sentView;
    private scopeClause;
}
