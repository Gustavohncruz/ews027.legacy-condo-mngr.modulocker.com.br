import { ResidentUnitValueInterface } from "../../../ews034/resident/resident.interface";
export interface UserEnrollReqInterface {
    name: string;
    phone: string;
    mcmSerialNumber: string;
    units: ResidentUnitValueInterface[];
    isHandicap?: boolean;
    receivesInAccessibleBox?: boolean;
}
export interface UserEnrollFindByPhoneReqInterface {
    phone: string;
    mcmSerialNumber: string;
}
export interface UserEnrollResultInterface {
    idUsuario: number;
    uuidUsuario: string;
    reused: boolean;
    mcmSerialNumber: string;
    units: ResidentUnitValueInterface[];
}
export interface UserEnrollLinkInterface {
    linked: boolean;
    idUsuario?: number;
    uuidUsuario?: string;
    name?: string;
    units?: ResidentUnitValueInterface[];
}
export interface EnrollComplementKindsReqInterface {
    mcmSerialNumber: string;
}
export interface EnrollComplementValueInterface {
    id: string;
    value: string;
    items?: EnrollComplementValueInterface[];
}
export interface EnrollComplementKindInterface {
    kindId: string;
    label: string;
    order: number;
    freeText: boolean;
    allowedValues?: EnrollComplementValueInterface[];
}
export interface EnrollComplementKindsResultInterface {
    kinds: EnrollComplementKindInterface[];
}
