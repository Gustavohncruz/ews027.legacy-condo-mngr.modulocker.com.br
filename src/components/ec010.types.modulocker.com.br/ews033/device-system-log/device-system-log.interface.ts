/** Trecho recente do log de um dispositivo, na ordem em que foi gravado. */
export interface DeviceSystemLogEntry {
    serialNumber: string;
    /** Vazio quando o dispositivo nunca enviou log. */
    lines:        string[];
    /** Linhas guardadas no total; `lines` traz só a cauda pedida. */
    total:        number;
}

export interface DeviceSystemLogTailRequest {
    serialNumbers: string[];
    /** Quantas linhas recentes trazer por dispositivo. */
    lines?:        number;
}

export interface DeviceSystemLogTailResponse {
    readAt: string;
    items:  DeviceSystemLogEntry[];
}
