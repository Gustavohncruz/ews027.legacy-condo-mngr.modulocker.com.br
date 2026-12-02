export interface DeviceSystemLogEntry {
    serialNumber: string;
    lines: string[];
    total: number;
}
export interface DeviceSystemLogTailRequest {
    serialNumbers: string[];
    lines?: number;
}
export interface DeviceSystemLogTailResponse {
    readAt: string;
    items: DeviceSystemLogEntry[];
}
