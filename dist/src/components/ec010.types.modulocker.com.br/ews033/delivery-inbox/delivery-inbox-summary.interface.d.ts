export interface DeliveryInboxSummaryRequest {
    days: number;
}
export interface DeliveryInboxSummaryDay {
    day: string;
    attempts: number;
}
export interface DeliveryInboxSummaryReason {
    reason: string;
    deliveries: number;
}
export interface DeliveryInboxSummaryDevice {
    serialNumber: string;
    deliveries: number;
    attempts: number;
    lastFailureAt: string;
    lastReason: string | null;
}
export interface DeliveryInboxSummary {
    days: number;
    failed: number;
    permanent: number;
    retrying: number;
    exhausted: number;
    failedAttempts: number;
    perDay: DeliveryInboxSummaryDay[];
    reasons: DeliveryInboxSummaryReason[];
    devices: DeliveryInboxSummaryDevice[];
}
