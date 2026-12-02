import { FcmCallEnvelope } from './fcm-common.interface';
export interface FcmNotificationAlertReqInterface extends FcmCallEnvelope {
    residentId?: string;
    notificationId: string;
    title: string;
    body?: string;
    message?: string;
    transactionId?: string | null;
    locker?: string | null;
    box?: string | null;
    date: string;
    isViewed?: number;
    createdAt: string;
}
