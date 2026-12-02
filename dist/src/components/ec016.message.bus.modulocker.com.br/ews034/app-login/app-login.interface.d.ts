import { AppResidentComplement } from "../app-activation/app-activation.interface";
export interface AppLoginRequest {
    newUser: boolean;
    username: string;
    password: string;
}
export interface AppLoginResult {
    phone: string;
    residentId?: string;
    residentIdx?: number;
    mlUsuarioIdx?: number;
    finished?: boolean;
    complements?: AppResidentComplement[];
    condoIds: string[];
    managedCondoIds: string[];
    isManager: boolean;
    activationCondoId?: string;
    activationModulockerId?: string;
    activationModulockerIdx?: number;
}
export interface AppEnsureGuidRequest {
    residentId: string;
}
export interface AppEnsureGuidResult {
    guid: string;
}
export interface AppRenewGuidRequest {
    residentId: string;
}
export interface AppRenewGuidResult {
    guid: string;
}
