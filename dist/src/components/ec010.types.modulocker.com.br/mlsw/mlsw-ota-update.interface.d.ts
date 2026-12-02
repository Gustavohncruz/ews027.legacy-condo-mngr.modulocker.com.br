import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
export interface MlswOtaUpdateRequestInterface extends MlswProcedureRequestInterface {
    idBatchUpdate: string;
    url: string;
    filename: string;
    version?: string;
    scheduledAt?: number;
    headers?: Record<string, string>;
}
export interface MlswOtaUpdateResultInterface {
    scheduled: boolean;
    filename: string;
    scheduledAt: number;
}
