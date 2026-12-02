import { ResidenCreatetUnitValueInterface } from "../resident/resident-create-req.interface";
export declare enum WppSessionCallerKind {
    Phone = "Phone",
    WppAccount = "WppAccount"
}
export interface WppSessionCaller {
    kind: WppSessionCallerKind;
    value: string;
}
export interface WppSessionKindValue {
    id: string;
    value: string;
}
export interface WppSessionLevelSelect {
    values: WppSessionKindValue[];
}
export interface WppSessionLevelInput {
    type: 'number' | 'text';
}
export type WppSessionBuildingLevel = WppSessionLevelSelect | WppSessionLevelInput;
export type WppSessionBuildingKind = {
    id: string;
    value: string;
} & WppSessionBuildingLevel;
export interface WppSessionResidentEntry {
    id?: string;
    name: string;
    unit: ResidenCreatetUnitValueInterface[];
    isHandi?: boolean;
    receiveOnlyOnHandiBoxes?: boolean;
    isIfoodUser?: boolean;
}
export interface WppSessionCondoInfo {
    name: string;
    description: string;
    address: string;
}
export interface WppSessionInfo {
    wppAccount: WppSessionCaller | null;
    id?: string;
    phone?: string;
    condo: WppSessionCondoInfo;
    modulockers: string[];
    residents: WppSessionResidentEntry[];
    buildingInfo: WppSessionBuildingKind[];
}
export interface WppSessionInfoSaveRequest {
    id?: string;
    phone: string;
    residents: WppSessionResidentEntry[];
}
export interface WppSessionInfoSaveResult {
    saved: boolean;
    id?: string;
    residents: WppSessionResidentEntry[];
}
