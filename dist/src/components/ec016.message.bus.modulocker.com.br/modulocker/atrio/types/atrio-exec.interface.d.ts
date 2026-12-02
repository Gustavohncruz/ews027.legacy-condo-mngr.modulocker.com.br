export interface AtrioExecShellRequestInterface {
    serialNumber: string;
    command: string;
    timeoutMs?: number;
}
export interface AtrioExecShellResponseInterface {
    ok: boolean;
    result?: string;
    exitCode?: number;
    code?: string;
    stdout?: string;
    stderr?: string;
    durationMs?: number;
    message?: string;
}
export interface AtrioExecSqlRequestInterface {
    serialNumber: string;
    query: string;
    timeoutMs?: number;
}
export interface AtrioExecSqlResponseInterface {
    ok: boolean;
    result?: string;
    rows?: Record<string, any>[];
    message?: string;
}
