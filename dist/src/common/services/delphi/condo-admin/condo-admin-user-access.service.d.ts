import { DataSource } from "typeorm";
import { AppBffUserBlockService } from "../app-bff/app-bff-user-block.service";
import { AppBffPendingService } from "../app-bff/app-bff-pending.service";
import { CondoAdminUserQueryService } from "./condo-admin-user-query.service";
export declare class CondoAdminUserConflictError extends Error {
}
export interface CondoAdminPendingUser {
    id: string;
    legacyCode: number;
    name: string;
    phone: string;
    unit: string;
    state: number;
    stateLabel: string | null;
    updatedAt: Date;
}
export declare class CondoAdminUserAccessService {
    private readonly dataSource;
    private readonly query;
    private readonly blocker;
    private readonly pending;
    private static readonly BLOQUEADO;
    private static readonly AGUARDANDO;
    constructor(dataSource: DataSource, query: CondoAdminUserQueryService, blocker: AppBffUserBlockService, pending: AppBffPendingService);
    setBlocked(uuid: string, condoId: string, blocked: boolean, scopedCondoIds?: string[]): Promise<void>;
    listPending(condoId: string, scopedCondoIds?: string[]): Promise<CondoAdminPendingUser[]>;
    decide(condoId: string, uuid: string, approve: boolean, scopedCondoIds?: string[]): Promise<{
        id: string;
        approved: boolean;
        decided: number;
    }>;
    private pendingOf;
    private findCondo;
}
