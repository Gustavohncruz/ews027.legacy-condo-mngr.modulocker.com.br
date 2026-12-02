export declare const CONN_ID_DO_EQUIPAMENTO: Buffer;
export declare const SEED_DO_EQUIPAMENTO: Buffer;
export declare const UID_DO_EQUIPAMENTO: Buffer;
export declare const IV_DO_EQUIPAMENTO: Buffer;
export declare const TAMANHO_DO_CABECALHO_CBSP = 11;
export declare const INICIO_DO_DOIT = 80;
export declare const QRCODE_DO_EQUIPAMENTO: string;
export declare const TICKET_DO_FORMATO_ANTIGO: string;
export interface TicketDoEquipamento {
    ticketUid: string;
    deviceUid: string;
    userUid: string;
    magicWord: string;
    secretMask: string;
    appSeed: string;
    accessCount: number;
    expiraEm: Date;
    janelaDiaria: number[];
    doitAddress: number;
    doitId: number;
    doit: Record<string, unknown>;
}
export declare function crc8(buf: Buffer): number;
export declare function chaveCompartilhada(connId: Buffer): Buffer;
export declare function ivDinamico(connId: Buffer, semente: number): Buffer;
export declare function decifra(dados: Buffer, chave: Buffer, iv: Buffer): Buffer;
export declare function comoOEquipamentoLe(base64: string): TicketDoEquipamento;
