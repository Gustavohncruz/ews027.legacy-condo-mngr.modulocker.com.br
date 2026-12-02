import { MlswDocType } from "./mlsw-rent.interface";
import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
export interface MlswWritableSettingsInterface {
    localDescription?: string;
    backgroundUrl?: string;
    documentType?: MlswDocType;
    documentDigits?: number;
    documentName?: string;
    passwordDigits?: number;
    documentValidatorEnabled?: boolean;
    documentValidatorScript?: string;
    adminPassword?: string;
    factoryPassword?: string;
    enableBluetooth?: boolean;
    btModuleName?: string;
    btModuleAddress?: string;
    btModuleClass?: number;
    useMinCamResolution?: boolean;
    useOpenVPN?: boolean;
    dynamicIP?: boolean;
    offlineDelivery?: boolean;
    configHotels?: boolean;
    userPreRentMessage?: string;
    userPreRentExitInterval?: number;
}
export interface MlswProtectedSettingsInterface {
    serialNumber?: string;
    brokerUrl?: string;
    brokerPassword?: string | null;
    brokerPort?: number;
    brokerUseSSL?: boolean;
}
export type MlswSettingsInterface = MlswWritableSettingsInterface & MlswProtectedSettingsInterface;
export interface MlswSettingsReadRequestInterface extends MlswProcedureRequestInterface {
    keys?: string[];
}
export interface MlswSettingsReadResultInterface {
    settings: MlswSettingsInterface;
}
export interface MlswSettingsWriteRequestInterface extends MlswProcedureRequestInterface {
    settings: MlswWritableSettingsInterface;
}
export type MlswSettingsRejectReason = 'protected' | 'unknown';
export interface MlswSettingsRejectedKeyInterface {
    key: string;
    reason: MlswSettingsRejectReason;
}
export interface MlswSettingsWriteResultInterface {
    written: string[];
    rejected: MlswSettingsRejectedKeyInterface[];
}
