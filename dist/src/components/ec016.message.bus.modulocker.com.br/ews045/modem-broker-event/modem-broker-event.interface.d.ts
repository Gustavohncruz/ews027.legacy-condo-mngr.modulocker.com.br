export interface ModemBrokerEventWriteRequestInterface {
    serialNumber: string;
    kind: 'connected' | 'disconnected';
    at: string;
    connectedAt?: string;
    reason?: string;
    ipAddress?: string;
    keepaliveS?: number;
}
