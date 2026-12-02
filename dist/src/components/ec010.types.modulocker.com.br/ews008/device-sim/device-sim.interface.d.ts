import { ConnectionType } from "../device/connection-type.enum";
export interface DeviceSimItem {
    id: string;
    idx: number;
    serialNumber: string;
    description?: string;
    ownerId?: string;
    connectionType: ConnectionType;
    simcardNumber: string;
    carrier?: string | null;
    carrierAgent?: string | null;
    phoneNumber?: string | null;
    technology?: string | null;
}
export interface DeviceSimListResponse {
    devices: DeviceSimItem[];
}
export interface DeviceSimEnrichItem {
    serialNumber: string;
    carrier?: string | null;
    carrierAgent?: string | null;
    phoneNumber?: string | null;
    technology?: string | null;
}
export interface DeviceSimEnrichRequest {
    devices: DeviceSimEnrichItem[];
}
export interface DeviceSimEnrichResponse {
    updated: number;
}
