export interface FcmCallEnvelope {
    application: string;
    token: string;
    correlationId?: string;
}
export interface FcmSendResInterface {
    success: boolean;
    messageId?: string;
    error?: string;
}
