import { DataSource, EntityManager } from "typeorm";
import { AppBffUserRemoveService } from "../app-bff/app-bff-user-remove.service";
import { CondoAdminUserQueryService } from "./condo-admin-user-query.service";
import { ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";
import { UserIdentityService } from "../user/user-identity.service";
export declare class CondoAdminUserRefusedError extends Error {
}
export interface CondoAdminUserInvite {
    phone: string;
    modulockerIds: string[];
}
export interface CondoAdminUserChanges {
    name?: string;
    cpf?: string;
    email?: string;
    nickname?: string;
    notes?: string;
    isHandicap?: boolean;
    receiveInCommonBoxes?: boolean;
    complements?: Array<{
        id: string;
        value: string;
    }>;
}
export declare class CondoAdminUserCommandService {
    private readonly dataSource;
    private readonly query;
    private readonly dispatch;
    private readonly remover;
    private readonly userIdentity;
    private readonly logger;
    private static readonly MIN_PHONE_LENGTH;
    private static readonly ORIGEM_FRONT;
    private static readonly STATUS_ACTIVE;
    private static readonly STATUS_WAITING;
    private static readonly TASK_NOTE;
    constructor(dataSource: DataSource, query: CondoAdminUserQueryService, dispatch: ModulockerDispatchStatusService, remover: AppBffUserRemoveService, userIdentity: UserIdentityService);
    invite(invite: CondoAdminUserInvite, scopedCondoIds?: string[]): Promise<{
        id: string;
    }>;
    update(uuid: string, changes: CondoAdminUserChanges, scopedCondoIds?: string[]): Promise<void>;
    remove(uuid: string, modulockerId: string | undefined, scopedCondoIds?: string[]): Promise<void>;
    send(uuid: string, scopedCondoIds?: string[]): Promise<void>;
    private resolveModulockers;
    private readManager;
    private createUser;
    private reinvite;
    enroll(tx: EntityManager, idUsuario: number, idMcm: number): Promise<void>;
}
