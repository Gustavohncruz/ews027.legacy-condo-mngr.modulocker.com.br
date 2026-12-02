export interface ModemBrokerSessionsRequestInterface {
    serialNumbers: string[];
}

/** Sessao aberta no broker agora. */
export interface ModemBrokerSessionEntry {
    serialNumber: string;
    /** Inicio da sessao no broker, ISO 8601. */
    connectedAt: string;
    ipAddress?: string;
    keepaliveS?: number;
}

export interface ModemBrokerSessionsResponsePayload {
    /** Quando o broker foi consultado, ISO 8601. */
    checkedAt: string;
    /** So os seriais pedidos que estao conectados; o que falta esta desconectado. */
    sessions: ModemBrokerSessionEntry[];
}
