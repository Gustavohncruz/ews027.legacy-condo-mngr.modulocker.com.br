import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
export interface MlswShellExecRequestInterface extends MlswProcedureRequestInterface {
    command: string;
}
export interface MlswShellExecResultInterface {
    exitCode: number;
    code: string;
    stdout: string;
    stderr: string;
    durationMs: number;
    truncated: boolean;
}
