/**
 * Linha do terminal embarcado do self-storage: ews033 -> ews005 -> action
 * Shell do Atrio (RPC no `ml.atrio.procedures.<serial>`).
 *
 * Os comandos sao os mesmos do exec-shell do condo-evo (sysinfo, tombstone,
 * crashlog, log...).
 */
export interface AtrioExecShellRequestInterface {
    serialNumber: string;
    /** Linha como no terminal: `tombstone -n 100000 tombstone_03` */
    command: string;
    /** Espera pela resposta do device; o ews005 aplica padrao e teto. */
    timeoutMs?: number;
}

export interface AtrioExecShellResponseInterface {
    /**
     * O device executou a linha. A falha do proprio comando vem em
     * `exitCode`/`code`/`stderr`, com `ok: true`, como num terminal.
     */
    ok: boolean;
    /**
     * Com `ok: false`, o `AtrioActionResult` pelo nome: `NotConnected` e
     * `NoResponseFromDevice` sao transporte (vale tentar de novo); os demais,
     * recusa do device. Ausente quando a falha foi antes de o device
     * responder (bus, cadastro, RPC vencido): tambem transporte.
     */
    result?: string;
    exitCode?: number;
    /** Codigo do shell do device: `OK`, `NotFound`, `BadArgs`... */
    code?: string;
    stdout?: string;
    stderr?: string;
    durationMs?: number;
    message?: string;
}

/**
 * Consulta no banco local do self-storage: action ExecSql do Atrio. O
 * `exec-sql` do terminal corta cada celula em 40 caracteres; este devolve as
 * linhas inteiras.
 */
export interface AtrioExecSqlRequestInterface {
    serialNumber: string;
    query: string;
    timeoutMs?: number;
}

export interface AtrioExecSqlResponseInterface {
    /** O device executou a consulta sem erro de SQL. */
    ok: boolean;
    /** Mesmo significado do `result` do shell. */
    result?: string;
    rows?: Record<string, any>[];
    message?: string;
}
