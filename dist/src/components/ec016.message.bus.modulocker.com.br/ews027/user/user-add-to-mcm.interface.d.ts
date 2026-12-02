export interface UserAddToMcmRequest {
    phone: string;
    idMcm: number;
    guid?: string;
}
export interface UserAddToMcmResult {
    idUsuario: number;
    guid: string;
    alreadyLinked: boolean;
}
