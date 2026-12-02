export interface AppUserSaveRequest {
    phone: string;
    name: string;
    condoId: string;
    units: {
        kindId: string;
        value: string;
    }[];
    complements?: {
        idComplemento: number;
        value: string;
    }[];
    isHandicap?: boolean;
    receiveOnlyOnHandiBoxes?: boolean;
    appOS?: string;
    appVersion?: string;
    firebaseToken?: string;
    tokenHash?: string;
}
export interface AppUserSaveResult {
    residentId: string;
    mlUsuarioIdx?: number;
    residentIdx: number;
    guid: string;
}
