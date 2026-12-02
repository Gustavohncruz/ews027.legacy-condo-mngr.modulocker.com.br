export interface AppUserSaveComplement {
    idComplemento: number;
    idEndereco: number;
    idTipoComplemento: number;
    value: string;
}
export interface AppUserSaveMcm {
    idMcm: number;
    complements: AppUserSaveComplement[];
}
export interface AppUserSaveRequest {
    idUsuario: number;
    name: string;
    phone: string;
    appOS?: string;
    appVersion?: string;
    firebaseToken?: string;
    isHandicap?: boolean;
    receiveInCommonBoxes?: boolean;
    notes?: string;
    mcmList: AppUserSaveMcm[];
}
export interface AppUserSaveResult {
    guid: string;
}
