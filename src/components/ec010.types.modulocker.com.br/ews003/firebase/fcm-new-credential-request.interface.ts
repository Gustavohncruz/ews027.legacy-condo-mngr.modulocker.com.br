import { FcmCallEnvelope } from './fcm-common.interface';

/**
 * Helper bus-fcm-new-credential — credentialType '1'.
 * Persistido pelo app como Credential, atualiza o badge no Android.
 */
export interface FcmNewCredentialReqInterface extends FcmCallEnvelope {
    credentialId: number | string;
    expiresAtMs: number;
    box: string;
    locker: string;
    ticket: string;
    password: string;
    usedBy?: string;
    status?: number;        // 1 = ativo
    updatedAtMs: number;
    badge?: number;

    /**
     * A descricao que o entregador digitou no equipamento.
     *
     * O app monta a credencial a partir do `data` do push e a guarda local; sem
     * este campo a encomenda salva por ai nasce sem descricao, mesmo quando a
     * lista do morador ja a traz.
     */
    obs?: string;
}
