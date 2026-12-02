import { ModemProcedureRequestInterface } from "./modem-procedure.interface";
export interface ModemOtaUpdateRequestInterface extends ModemProcedureRequestInterface {
    url: string;
    version: string;
    zipSha256: string;
    idBatchUpdate?: string;
    filename?: string;
}
export interface ModemOtaUpdateResultInterface {
    accepted: boolean;
    currentVersion?: string;
}
