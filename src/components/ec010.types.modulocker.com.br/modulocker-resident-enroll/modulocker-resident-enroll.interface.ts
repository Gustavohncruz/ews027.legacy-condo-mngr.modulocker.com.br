export interface MlResidentEnrollCheck {
    qrcode?: string;
    code?: string;
}

export interface MlResidentEnrollCheckResult {
    modulockerId: string;
    modulocker: string;
    condo: string;
    qrcode?: string;
    code?: string;
    generatedAt: Date;
}