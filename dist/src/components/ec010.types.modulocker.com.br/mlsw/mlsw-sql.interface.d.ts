import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
export interface MlswSqlExecRequestInterface extends MlswProcedureRequestInterface {
    query: string;
    textMode?: boolean;
}
export interface MlswSqlExecResultInterface {
    count: number;
    rows?: Record<string, string>[];
    raw?: string;
}
