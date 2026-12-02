import { DataSource } from "typeorm";
import { ModulockerDispatchStatus, ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";
export declare class CondoAdminModulockerNotFoundError extends Error {
}
export declare class CondoAdminModulockerRefusedError extends Error {
}
export interface CondoAdminModulockerUsersSendView {
    modulockerId: string;
    mlSN: string;
    sentToModulocker: {
        state: ModulockerDispatchStatus['state'];
        requestedAt: Date | null;
        confirmedAt: Date | null;
    };
}
export declare class CondoAdminModulockerUsersSendService {
    private readonly dataSource;
    private readonly dispatch;
    private static readonly TASK_NOTE;
    private static readonly NO_IP;
    constructor(dataSource: DataSource, dispatch: ModulockerDispatchStatusService);
    send(uuidMcm: string, scopedCondoIds?: string[]): Promise<CondoAdminModulockerUsersSendView>;
    status(uuidMcm: string, scopedCondoIds?: string[]): Promise<CondoAdminModulockerUsersSendView>;
    private view;
    private findModulocker;
}
