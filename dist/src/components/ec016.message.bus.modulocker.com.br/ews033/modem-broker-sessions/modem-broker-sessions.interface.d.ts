export interface ModemBrokerSessionsRequestInterface {
    serialNumbers: string[];
}
export interface ModemBrokerSessionEntry {
    serialNumber: string;
    connectedAt: string;
    ipAddress?: string;
    keepaliveS?: number;
}
export interface ModemBrokerSessionsResponsePayload {
    checkedAt: string;
    sessions: ModemBrokerSessionEntry[];
}
