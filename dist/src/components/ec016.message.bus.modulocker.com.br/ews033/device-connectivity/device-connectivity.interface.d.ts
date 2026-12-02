export interface DeviceConnectivityEntry {
    serialNumber: string;
    brokerConnected: boolean;
    keepaliveAlive: boolean;
    keepaliveAt: string | null;
    isConnected: boolean;
}
export interface DeviceConnectivityBatchRequest {
    serialNumbers: string[];
}
export interface DeviceConnectivityBatchResponse {
    checkedAt: string;
    items: DeviceConnectivityEntry[];
}
