export interface UserEnsureByPhoneRequest {
    phone: string;
    guid?: string;
    uuidUsuario?: string;
    idUsuario?: number;
}
export interface UserEnsureByPhoneResult {
    idUsuario: number;
    uuidUsuario: string;
    reused: boolean;
    guid: string;
}
