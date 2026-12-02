export interface EnrollUnit {
    key: string;
    value: string;
}
export interface EnrollReq {
    name: string;
    phone: string;
    mcmSerialNumber: string;
    units: EnrollUnit[];
    isHandicap?: boolean;
    receivesInAccessibleBox?: boolean;
}
export interface EnrollResult {
    idUsuario: number;
    uuidUsuario: string;
    reused: boolean;
    mcmSerialNumber: string;
    units: EnrollUnit[];
}
export interface EnrollFindByPhoneReq {
    phone: string;
    mcmSerialNumber: string;
}
export interface EnrollFindByPhoneResult {
    linked: boolean;
    idUsuario?: number;
    uuidUsuario?: string;
    name?: string;
    units?: EnrollUnit[];
}
export interface EnrollKindsReq {
    mcmSerialNumber: string;
}
export interface EnrollAllowedValue {
    id: string;
    value: string;
    items?: EnrollAllowedValue[];
}
export interface EnrollKindItem {
    kindId: string;
    label: string;
    order: number;
    freeText: boolean;
    allowedValues?: EnrollAllowedValue[];
}
export interface EnrollKindsResult {
    kinds: EnrollKindItem[];
}
