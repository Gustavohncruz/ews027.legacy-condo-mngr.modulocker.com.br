export interface AppComplementStandardRequest {
    idMcm: number;
}
export interface AppComplementValue {
    valueId: string;
    value: string;
}
export interface AppComplementKind {
    kindId: string;
    label: string;
    onlyNumber: number;
    values: AppComplementValue[];
}
export interface AppComplementStandardResult {
    idSite: string;
    kinds: AppComplementKind[];
}
