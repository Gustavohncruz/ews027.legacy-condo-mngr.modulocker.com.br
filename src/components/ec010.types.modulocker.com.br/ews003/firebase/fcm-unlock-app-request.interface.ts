import { FcmCallEnvelope } from './fcm-common.interface';

/**
 * Helper bus-fcm-unlock-app — credentialType '2'.
 * Remove a senha local do app. Sem campos extras.
 */
export interface FcmUnlockAppReqInterface extends FcmCallEnvelope {}
