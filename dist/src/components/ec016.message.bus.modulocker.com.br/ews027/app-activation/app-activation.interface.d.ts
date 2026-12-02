import { AppBffUser } from "../../app-bff/types/app-bff-read.interface";
export interface AppActivationStartRequest {
    phone: string;
    idMcm: number;
}
export interface AppActivationStartResult {
    queued: boolean;
}
export interface AppActivationCheckRequest {
    tokenHash: string;
}
export interface AppActivationCheckResult {
    user: AppBffUser;
}
export interface AppActivationResendRequest {
    phone: string;
    idUsuario?: string;
    manager?: boolean;
}
export interface AppActivationResendResult {
    queued: boolean;
}
