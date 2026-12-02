/**
 * Acoes do backoffice sobre um modem (ews045 -> ews033 -> aparelho).
 *
 * O ews045 e' a porta HTTP; quem publica em `atrio/{serialNumber}/procedure` e'
 * o ews033. Os nomes das procedures no aparelho estao no `ModemProcedureItem`
 * do ews033 e casam por string com o `on_command` do agente.
 */
export interface ModemProcedureRequestInterface {
    serialNumber: string;
}

/**
 * Repasse generico ao RPC do painel do aparelho.
 *
 * `params` e' a string form-urlencoded que o `router.cgi` espera (`campo=valor&...`),
 * e nao um objeto: e' assim que o agente le o campo.
 */
export interface ModemRpcForwardRequestInterface extends ModemProcedureRequestInterface {
    rpc: string;
    params?: string;
}

/** Resposta do `modem-reboot`: o aparelho responde 202 e so entao reinicia. */
export interface ModemRebootResultInterface {
    scheduled: boolean;
}

/** Contadores da FSM de conexao do agente, devolvidos pelo diagnostico. */
export interface ModemDiagnosticsResultInterface {
    log: string;
    agentVersion: string;
    fsmState: number;
    totalConnects: number;
    totalDisconnects: number;
    totalRecreates: number;
    rebootsLastDay: number;
}
