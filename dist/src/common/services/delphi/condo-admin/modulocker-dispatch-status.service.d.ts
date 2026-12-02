import { DataSource, EntityManager } from "typeorm";
export type ModulockerDispatchState = 'never-sent' | 'queued' | 'not-dispatched' | 'sending' | 'awaiting-confirmation' | 'confirmed' | 'failed';
export interface ModulockerDispatchStatus {
    idMcm: number;
    state: ModulockerDispatchState;
    requestedAt: Date | null;
    confirmedAt: Date | null;
}
export declare const DispatchKind: {
    readonly users: {
        readonly task: 1;
        readonly ack: 0;
    };
    readonly config: {
        readonly task: 2;
        readonly ack: 5;
    };
};
export type DispatchKindName = keyof typeof DispatchKind;
export declare const dispatchKindOfTask: (task: number) => DispatchKindName | undefined;
export declare class ModulockerDispatchStatusService {
    private readonly dataSource;
    private static readonly TASK_OPEN;
    private static readonly TASK_GENERATED;
    private static readonly CMD_EXECUTED;
    private static readonly CMD_FAILED;
    constructor(dataSource: DataSource);
    enqueue(manager: EntityManager, kind: DispatchKindName, target: {
        idUsuario?: number;
        idMcm?: number;
    }, note: string): Promise<number>;
    statusOf(kind: DispatchKindName, where: {
        idUsuario?: number;
        idMcm?: number;
    }, idMcms: number[]): Promise<ModulockerDispatchStatus[]>;
    statusOfTask(kind: DispatchKindName, idTaskTray: number, idMcms: number[]): Promise<ModulockerDispatchStatus[]>;
    private resolveTask;
    private resolve;
}
