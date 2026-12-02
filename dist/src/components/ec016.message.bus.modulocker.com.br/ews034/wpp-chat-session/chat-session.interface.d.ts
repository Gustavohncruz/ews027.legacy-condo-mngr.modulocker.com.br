export interface ChatSessionCreateRequest {
    deviceSerial: string;
    caller?: string;
}
export interface ChatSessionCreateResult {
    token: string;
    link: string;
    condoName: string;
}
