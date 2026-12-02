import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
export interface MlswRentCancelRequestInterface extends MlswProcedureRequestInterface {
    rent: string;
    reason?: string;
}
export interface MlswRentCancelResultInterface {
    rent: string;
    tag: number;
    finishedAt: string;
}
