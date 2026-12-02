export declare enum DeliveryInboxState {
    Exhausted = "exhausted",
    Retrying = "retrying",
    Permanent = "permanent"
}
export interface DeliveryInboxExhaustedListRequest {
    offset: number;
    limit: number;
}
export interface DeliveryInboxExhaustedItem {
    inboxId: string;
    syncableId: string;
    deliveryId: string;
    serialNumber: string;
    tag: number | null;
    residentId: string | null;
    unitId: string | null;
    deliveryByUnit: boolean;
    createdAt: string;
    attempts: number;
    exhaustedAt: string;
    lastError: string | null;
    state: DeliveryInboxState;
    retriggerable: boolean;
    stateReason: string | null;
}
export interface DeliveryInboxExhaustedPage {
    total: number;
    offset: number;
    limit: number;
    items: DeliveryInboxExhaustedItem[];
}
export interface DeliveryInboxRetriggerRequest {
    ids: string[];
    requestedBy?: string;
}
