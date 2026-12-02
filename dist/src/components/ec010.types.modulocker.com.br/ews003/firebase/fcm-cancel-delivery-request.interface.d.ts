import { FcmCallEnvelope } from './fcm-common.interface';
export interface FcmCancelDeliveryReqInterface extends FcmCallEnvelope {
    credentialId: number | string;
    box: string;
    canceledAt: string;
    locker?: string;
    badge?: number;
}
