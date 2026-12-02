/** Conectividade de um device: presença no broker EMQX + keepalive dentro da janela. */
export interface DeviceConnectivityEntry {
    serialNumber:    string;
    brokerConnected: boolean;
    /** Há keepalive dentro da janela de validade (TTL da chave no ews033). */
    keepaliveAlive:  boolean;
    keepaliveAt:     string | null;
    /** Vivo de fato: conectado no broker **e** com keepalive na janela. */
    isConnected:     boolean;
}

export interface DeviceConnectivityBatchRequest {
    serialNumbers: string[];
}

export interface DeviceConnectivityBatchResponse {
    checkedAt: string;
    items:     DeviceConnectivityEntry[];
}
