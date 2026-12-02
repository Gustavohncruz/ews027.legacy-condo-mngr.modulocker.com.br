export declare enum AppUserLookup {
    Phone = "phone",
    Id = "id"
}
export interface AppUserReadRequest {
    lookup: AppUserLookup;
    value: string;
}
export interface AppUserComplement {
    kindId: string;
    kindIdx: number;
    label: string;
    order: number;
    valueId: string;
    valueIdx: number;
    value: string;
}
export interface AppUserModulocker {
    modulockerId: string;
    modulockerIdx: number;
    description: string;
    serialNumber: string;
}
export interface AppUserCondo {
    condoId: string;
    condoIdx: number;
    name: string;
    publicCode: string;
    street: string;
    number: string;
    district: string;
    zipCode: string;
    city: string;
    state: string;
    residentName: string;
    status: string;
    isHandicap: boolean;
    receiveOnlyOnHandiBoxes: boolean;
    useManagementApp: boolean;
    recipientIds: string[];
    unitIdx?: number;
    modulockers: AppUserModulocker[];
    complements: AppUserComplement[];
}
export interface AppUserReadResult {
    residentId: string;
    residentIdx: number;
    mlUsuarioIdx?: number;
    phone: string;
    firebaseToken?: string;
    guid?: string;
    appOS?: string;
    appVersion?: string;
    notifyWhatsapp?: boolean;
    appStatus?: number;
    condos: AppUserCondo[];
}
