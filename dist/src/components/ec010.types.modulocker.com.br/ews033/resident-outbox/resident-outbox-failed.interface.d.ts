export declare enum ResidentOutboxState {
    Rejected = "rejected",
    RejectedDuplicate = "rejected-duplicate",
    NotifyExhausted = "notify-exhausted",
    NotifiedUnacked = "notified-unacked",
    Waiting = "waiting"
}
export interface ResidentOutboxFailedListRequest {
    offset: number;
    limit: number;
}
export interface ResidentOutboxFailedItem {
    outboxId: string;
    serialNumber: string;
    command: string;
    residentId: string;
    residentName: string | null;
    createdAt: string;
    synchedAt: string | null;
    rejectReason: string | null;
    notifyAttempts: number;
    lastError: string | null;
    state: ResidentOutboxState;
    retriggerable: boolean;
    stateReason: string | null;
}
export interface ResidentOutboxFailedPage {
    total: number;
    offset: number;
    limit: number;
    items: ResidentOutboxFailedItem[];
}
export interface ResidentOutboxRetriggerRequest {
    ids: string[];
    requestedBy?: string;
}
