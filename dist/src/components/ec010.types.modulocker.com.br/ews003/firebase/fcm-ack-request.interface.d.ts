export interface FcmAckReqInterface {
    notificationID: string;
    event: 'received' | 'opened';
    occurredAt: string;
}
export interface FcmAckResInterface {
    success: boolean;
    applied?: boolean;
    reason?: string;
}
