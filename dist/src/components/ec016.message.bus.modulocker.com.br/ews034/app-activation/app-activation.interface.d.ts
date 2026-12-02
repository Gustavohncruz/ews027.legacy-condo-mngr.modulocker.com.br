export interface AppActivationStartRequest {
    phone: string;
    modulockerId?: string;
    modulockerIdx?: number;
}
export interface AppActivationStartResult {
    queued: boolean;
    residentId: string;
    residentIdx: number;
}
export interface AppActivationCheckRequest {
    tokenHash: string;
    phone?: string;
}
export interface AppActivationCheckResult {
    phone: string;
    condoId: string;
    modulockerId: string;
    modulockerIdx: number;
    serialNumber: string;
    residentId?: string;
    residentIdx?: number;
    mlUsuarioIdx?: number;
    finished: boolean;
    complements: AppResidentComplement[];
    condo: AppActivationCondo;
}
export interface AppActivationCondo {
    name: string;
    publicCode: string;
    street: string;
    number: string;
    district: string;
    zipCode: string;
    city: string;
    state: string;
}
export interface AppResidentComplement {
    kindId: string;
    kindIdx: number;
    label: string;
    order: number;
    complementId: string;
    complementIdx: number;
    value: string;
}
export interface AppActivationResendRequest {
    phone: string;
    residentId?: string;
    manager?: boolean;
}
export interface AppActivationResendResult {
    queued: boolean;
}
