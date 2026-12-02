import { OtaStepName } from "./ota-step-name.enum";
export interface OtaStepArgsInterface {
    percent?: number;
    file?: string;
    version?: string;
    fromVersion?: string;
    reason?: string;
    attempt?: number;
    [key: string]: unknown;
}
export interface OtaStepRequestInterface {
    serialNumber: string;
    idBatchUpdate: string;
    step: OtaStepName;
    at: string;
    args?: OtaStepArgsInterface;
}
export interface OtaStepResponseInterface {
    ok: boolean;
}
