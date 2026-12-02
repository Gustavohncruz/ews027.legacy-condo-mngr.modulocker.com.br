import { FcmCallEnvelope } from './fcm-common.interface';
export interface FcmNewCredentialReqInterface extends FcmCallEnvelope {
    credentialId: number | string;
    expiresAtMs: number;
    box: string;
    locker: string;
    ticket: string;
    password: string;
    usedBy?: string;
    status?: number;
    updatedAtMs: number;
    badge?: number;
    obs?: string;
}
