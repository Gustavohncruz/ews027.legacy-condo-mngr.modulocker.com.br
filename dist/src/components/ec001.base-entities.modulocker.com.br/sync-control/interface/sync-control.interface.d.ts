export declare enum SyncWorkerState {
    notSynched = 0,
    synched = 1,
    error = 2,
    waitingForSynch = 3
}
export interface ISyncControl {
    lastTouch: Date;
    counter: number;
    syncState: SyncWorkerState;
}
