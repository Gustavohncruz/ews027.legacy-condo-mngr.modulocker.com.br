export declare enum SyncableState {
    NotSynched = "NotSynched",
    RunningSynch = "RunningSynch",
    ScheduledToRetry = "ScheduledToRetry",
    Synched = "Synched",
    Exhausted = "Exhausted"
}
export interface SynchableInterface {
    synchState: SyncableState;
    attempts: number;
    nextSynchAttemp: Date;
    entityId: string;
    service: string;
}
export interface ISyncableResult {
    success: boolean;
    errorMessage?: string;
    entitySnapshot?: Record<string, any>;
    nextTouchMinutes?: number;
}
