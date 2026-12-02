/**
 * Envelope comum a todos os helpers FCM.
 * Carrega tudo que o EWS003 precisa para resolver o destino e a aplicação.
 */
export interface FcmCallEnvelope {
    /** Nome lógico cadastrado em tbl_firebase_applications (ex.: 'modulocker-condo') */
    application: string;
    /** Token FCM do destinatário (caller fornece — sem registry no EWS003) */
    token: string;
    /** Para o caller correlacionar com a entidade dele */
    correlationId?: string;
}

export interface FcmSendResInterface {
    success: boolean;
    /** id local em tbl_firebase_messages — também embarcado no payload como `notificationID` */
    messageId?: string;
    error?: string;
}
