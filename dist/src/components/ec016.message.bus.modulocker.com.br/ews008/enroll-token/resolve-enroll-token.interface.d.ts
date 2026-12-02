export interface ResolveEnrollTokenRequest {
    token: string;
}
export interface ResolveEnrollTokenResponse {
    valid: boolean;
    deviceSerial?: string;
    modulockerId?: string;
    reason?: string;
}
