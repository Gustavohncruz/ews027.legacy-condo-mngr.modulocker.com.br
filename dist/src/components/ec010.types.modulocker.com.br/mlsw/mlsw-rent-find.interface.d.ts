import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
import { MlswDocType } from "./mlsw-rent.interface";
export interface MlswRentFindRequestInterface extends MlswProcedureRequestInterface {
    userDoc: string;
    docType: MlswDocType;
    password: string;
}
export interface MlswRentFoundInterface {
    mlswSn: string;
    mlswName: string;
    venue: string;
    box: number;
    size: number;
    startedAt: string;
}
export interface MlswRentFindResultInterface {
    rents: MlswRentFoundInterface[];
}
