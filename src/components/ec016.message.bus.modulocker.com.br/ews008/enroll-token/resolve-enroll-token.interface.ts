/**
 * Contrato do cmd ews008_resolveEnrollToken: valida o token de resident-enroll
 * (9 dígitos base36) na fronteira da custódia da chave (ews008) e devolve a
 * identidade do device. Tipos mantidos no ec016 (servidor ews008 e cliente ews003).
 */
export interface ResolveEnrollTokenRequest {
    token: string;
}

export interface ResolveEnrollTokenResponse {
    valid: boolean;
    /** serialNumber do device (quando válido) */
    deviceSerial?: string;
    /** uuid do device = MODULOCKER_ID (quando válido) */
    modulockerId?: string;
    /** motivo da recusa (telemetria): malformed | unknown_device | no_code | bad_totp | replay */
    reason?: string;
}
