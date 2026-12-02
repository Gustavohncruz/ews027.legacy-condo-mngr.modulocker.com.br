export interface AppUserPhoneChangeRequest {
    residentId: string;
    phone: string;
    tokenHash?: string;
}
export interface AppUserPhoneChangeResult {
    residentId: string;
    mlUsuarioIdx?: number;
    residentIdx: number;
    guid: string;
}
