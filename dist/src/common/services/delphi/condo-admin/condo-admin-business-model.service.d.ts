import { DataSource } from "typeorm";
import { ModulockerDispatchStatus, ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";
export declare class CondoAdminBusinessModelNotFoundError extends Error {
}
export declare class CondoAdminBusinessModelConflictError extends Error {
}
export declare class CondoAdminBusinessModelRefusedError extends Error {
}
export interface CondoAdminBusinessModelView {
    modulockerId: string;
    mlSN: string;
    parameters: Array<{
        key: string;
        value: string;
    }>;
    sentToModulocker: {
        state: ModulockerDispatchStatus['state'];
        requestedAt: Date | null;
        confirmedAt: Date | null;
    };
}
export declare class CondoAdminBusinessModelService {
    private readonly dataSource;
    private readonly dispatch;
    private static readonly TASK_NOTE;
    private static readonly NO_IP;
    private static readonly MAX_LENGTH;
    private static readonly QUOTED_KEY;
    constructor(dataSource: DataSource, dispatch: ModulockerDispatchStatusService);
    find(uuidMcm: string, scopedCondoIds?: string[]): Promise<CondoAdminBusinessModelView>;
    create(uuidMcm: string, parameter: {
        key: string;
        value: string;
    }, scopedCondoIds?: string[]): Promise<CondoAdminBusinessModelView>;
    update(uuidMcm: string, key: string, value: string, scopedCondoIds?: string[]): Promise<CondoAdminBusinessModelView>;
    remove(uuidMcm: string, key: string, scopedCondoIds?: string[]): Promise<CondoAdminBusinessModelView>;
    send(uuidMcm: string, scopedCondoIds?: string[]): Promise<CondoAdminBusinessModelView>;
    private enqueue;
    private hasKey;
    private requireKey;
    private checkKey;
    private checkValue;
    private view;
    private findModulocker;
}
