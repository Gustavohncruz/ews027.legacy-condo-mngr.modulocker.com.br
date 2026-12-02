export interface ResidentAccountByPhoneRequest {
    phone: string;
}
export interface ResidentAccountByPhoneResult {
    residentId: string;
    mlUsuarioIdx?: number;
}
