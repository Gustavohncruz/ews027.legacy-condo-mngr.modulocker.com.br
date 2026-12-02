export enum SyncableState {
    NotSynched = 'NotSynched',
    RunningSynch = 'RunningSynch',
    ScheduledToRetry = 'ScheduledToRetry',
    Synched = 'Synched',
    Exhausted = 'Exhausted',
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
    /**
     * Sobrescreve o intervalo de next-touch (em minutos) para ESTA execução.
     * Prioridade: resultado > decorator > constante global.
     */
    nextTouchMinutes?: number;
}
