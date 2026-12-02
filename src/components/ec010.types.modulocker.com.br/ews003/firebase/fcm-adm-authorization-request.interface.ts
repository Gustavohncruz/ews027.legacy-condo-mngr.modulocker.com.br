import { FcmCallEnvelope } from './fcm-common.interface';

/**
 * Helper bus-fcm-adm-authorization — credentialType '5'.
 * Atualiza o userStatus do primeiro MCM. App parseia stUser de string para int.
 */
export interface FcmAdmAuthorizationReqInterface extends FcmCallEnvelope {
    stUser: number;
}
