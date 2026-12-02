import { DataSource } from "typeorm";
import { ModulockerDispatchStatusService } from "../condo-admin/modulocker-dispatch-status.service";
import { CondoAdminModulockerUsersSendService } from "../condo-admin/condo-admin-modulocker-users-send.service";
export type RegistrySendKind = 'users' | 'config';
export interface RegistrySendView {
    modulockerId: string;
    kind: RegistrySendKind;
    sentToModulocker: {
        state: string;
        requestedAt: Date | null;
        confirmedAt: Date | null;
    };
}
export interface RegistryNormalizeView {
    modulockerId: string;
    tag: number;
    queued: Array<{
        legacyId: number;
        tid: number;
        url: string;
    }>;
}
export declare class RegistryDeviceService {
    private readonly dataSource;
    private readonly dispatch;
    private readonly usersSend;
    private static readonly NO_IP;
    private static readonly TASK_NOTE;
    private static readonly QUEUE_HEADER;
    private static readonly MAX_TID;
    constructor(dataSource: DataSource, dispatch: ModulockerDispatchStatusService, usersSend: CondoAdminModulockerUsersSendService);
    sendUsers(uuid: string): Promise<RegistrySendView>;
    sendConfig(uuid: string, note: string): Promise<RegistrySendView>;
    sendStatus(uuid: string, kind: RegistrySendKind): Promise<RegistrySendView>;
    normalizeBox(uuid: string, tag: number): Promise<RegistryNormalizeView>;
    private view;
    private findMcm;
    private static requireIp;
}
