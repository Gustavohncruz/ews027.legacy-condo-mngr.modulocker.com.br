export interface SmsActivationTokenRequest {
    phone: string;
    token: string;
}
export interface SmsSendResponse {
    sent: boolean;
    message: string;
}
