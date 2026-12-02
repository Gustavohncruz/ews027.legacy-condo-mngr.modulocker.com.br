/** O código de ativação do app, por SMS. */
export interface SmsActivationTokenRequest {
    /** Telefone do destinatário, com DDI. Máscara é tolerada. */
    phone: string;
    /** O código que o morador vai digitar na tela de ativação. */
    token: string;
}

export interface SmsSendResponse {
    sent: boolean;
    message: string;
}
