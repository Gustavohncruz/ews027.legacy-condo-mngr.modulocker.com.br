export interface AppComplementStandardRequest {
    condoId: string;
}
export interface AppComplementValue {
    valueId: string;
    valueIdx: number;
    value: string;
}
export interface AppComplementKind {
    kindId: string;
    kindIdx: number;
    label: string;
    order: number;
    values: AppComplementValue[];
}
export interface AppComplementStandardResult {
    condoId: string;
    kinds: AppComplementKind[];
}
