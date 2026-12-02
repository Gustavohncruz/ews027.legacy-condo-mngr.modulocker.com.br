/**
 * Helper bus-fcm-ack — app reporta entrega/abertura.
 * notificationID = id local em tbl_firebase_messages (= ctx.notificationId no payload).
 */
export interface FcmAckReqInterface {
    notificationID: string;
    event: 'received' | 'opened';
    /** ISO */
    occurredAt: string;
}

export interface FcmAckResInterface {
    success: boolean;
    applied?: boolean;
    reason?: string;
}
