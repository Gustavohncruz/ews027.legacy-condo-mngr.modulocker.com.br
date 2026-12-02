import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";

/**
 * `mlsw-shell-exec` — CONTRATO_MLSW §2.6, mesmo contrato do `exec-shell` do
 * condo-evo.
 */
export interface MlswShellExecRequestInterface extends MlswProcedureRequestInterface {
    /** string não vazia; ausente, não-string ou vazia → 400 */
    command: string;
}

export interface MlswShellExecResultInterface {
    exitCode: number;
    code: string;
    /** truncado em 64 KiB */
    stdout: string;
    /** truncado em 64 KiB */
    stderr: string;
    durationMs: number;
    /** true quando stdout ou stderr foi truncado */
    truncated: boolean;
}
