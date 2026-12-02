export declare enum ResidentPreEnrollAckState {
    Acked = "acked",
    NotAcked = "notAcked",
    Waiting = "waiting"
}
export declare enum ResidentPreEnrollSyncState {
    Pending = "pending",
    Sent = "sent",
    Failed = "failed",
    Exhausted = "exhausted"
}
export interface ResidentPreEnrollDetail {
    name: string;
    kindValues: string[];
    isHandi?: boolean;
    receiveOnlyOnAccessible?: boolean;
    receiveIfood?: boolean;
}
export interface ResidentPreEnrollCreateRequest {
    phone: string;
    condoId: string;
    names: ResidentPreEnrollDetail[];
}
export interface ResidentPreEnrollCreateResult {
    id: string;
    slug: string;
    link: string;
    state: ResidentPreEnrollAckState;
}
export interface ResidentPreEnrollSyncCell {
    status: ResidentPreEnrollSyncState;
    at?: string;
    attempts: number;
    errorMessage?: string;
}
export interface ResidentPreEnrollSyncDeviceCell extends ResidentPreEnrollSyncCell {
    serialNumber: string;
}
export interface ResidentPreEnrollResidentStatus extends ResidentPreEnrollDetail {
    identifierId?: string;
    condo: ResidentPreEnrollSyncCell;
    modulockers: ResidentPreEnrollSyncDeviceCell[];
}
export interface ResidentPreEnrollModulocker {
    serialNumber: string;
    description: string;
}
export interface ResidentPreEnrollSyncCounters {
    sent: number;
    pending: number;
    failed: number;
    exhausted: number;
}
export interface ResidentPreEnrollSummary {
    id: string;
    phone: string;
    condo?: {
        id: string;
        name: string;
    };
    state: ResidentPreEnrollAckState;
    startedAt: string;
    ackedAt?: string;
    residentsCount: number;
    synchedOnCondo: boolean;
    synchedOnModulocker: boolean;
    counters: ResidentPreEnrollSyncCounters;
    errorMessage?: string;
}
export interface ResidentPreEnrollDetailResult {
    id: string;
    phone: string;
    state: ResidentPreEnrollAckState;
    startedAt: string;
    ackedAt?: string;
    condo: {
        id: string;
        name: string;
    };
    synchedOnCondo: boolean;
    synchedOnModulocker: boolean;
    errorMessage?: string;
    modulockers: ResidentPreEnrollModulocker[];
    residents: ResidentPreEnrollResidentStatus[];
}
export interface ResidentPreEnrollTermsInfo {
    valid: boolean;
    state?: ResidentPreEnrollAckState;
    condoName?: string;
    phone?: string;
    residents?: ResidentPreEnrollDetail[];
    unitKinds?: string[];
    terms?: string;
}
export interface ResidentPreEnrollAckRequest {
    accepted: boolean;
}
export interface ResidentPreEnrollAckResult {
    state: ResidentPreEnrollAckState;
    ackedAt: string;
    created: number;
}
