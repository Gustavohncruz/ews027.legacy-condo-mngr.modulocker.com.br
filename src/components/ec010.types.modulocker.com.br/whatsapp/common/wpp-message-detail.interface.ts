import { WppMessageFormatterKey } from './wpp-message-formatter-key.enum';
import { WppMessageStatusKey } from './wpp-message-status-key.enum';

/**
 * Passo de webhook (transição de status) para exibição no frontend.
 */
export interface WppHookStepDetail {
    fromStatus: WppMessageStatusKey;
    toStatus: WppMessageStatusKey;
    applied: boolean;
    errorCode: string | null;
    errorDescription: string | null;
    createdAt: Date;
}

/**
 * Detalhe de uma mensagem WhatsApp para exibição no frontend.
 *   - messageId: uuid do registro em tbl_016 (ews003)
 *   - metaId: twilioSid (id na Meta/Twilio)
 *   - formatter/status: expostos como key string (não valor numérico)
 *   - errorDescription: texto PT-BR leigo via catálogo; fallback p/ twilioErrorMessage
 */
export interface WppMessageDetail {
    messageId: string;
    metaId: string | null;
    formatter: WppMessageFormatterKey;
    args: Record<string, unknown>;
    solvedMessage: string | null;
    status: WppMessageStatusKey;
    errorCode: string | null;
    errorDescription: string | null;
    steps: WppHookStepDetail[];
}

export interface WppMessageDetailBatchReq {
    messageIds: string[];
}

export interface WppMessageDetailBatchRes {
    items: WppMessageDetail[];
}
