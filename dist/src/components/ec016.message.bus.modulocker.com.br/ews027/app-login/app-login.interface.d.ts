export interface AppLoginRequest {
    newUser: boolean;
    username: string;
    password: string;
}
export interface AppLoginResult {
    idUsuario: number;
    phone: string;
}
export interface AppRenewGuidRequest {
    idUsuario: number;
}
export interface AppRenewGuidResult {
    guid: string;
}
