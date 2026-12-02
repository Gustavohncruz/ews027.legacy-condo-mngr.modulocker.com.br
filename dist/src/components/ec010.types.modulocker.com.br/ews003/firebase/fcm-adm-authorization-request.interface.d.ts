import { FcmCallEnvelope } from './fcm-common.interface';
export interface FcmAdmAuthorizationReqInterface extends FcmCallEnvelope {
    stUser: number;
}
