export interface ModemProcedureRequestInterface {
    serialNumber: string;
}
export interface ModemRpcForwardRequestInterface extends ModemProcedureRequestInterface {
    rpc: string;
    params?: string;
}
export interface ModemRebootResultInterface {
    scheduled: boolean;
}
export interface ModemDiagnosticsResultInterface {
    log: string;
    agentVersion: string;
    fsmState: number;
    totalConnects: number;
    totalDisconnects: number;
    totalRecreates: number;
    rebootsLastDay: number;
}
