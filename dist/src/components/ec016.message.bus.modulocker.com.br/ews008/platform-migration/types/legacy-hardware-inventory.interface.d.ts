export interface LegacyInventoryBridgeInterface {
    address: number;
    uid: string;
    serialNumber?: string;
    enrolled: boolean;
}
export declare enum BoxSizeName {
    P = "P",
    M = "M",
    G = "G",
    GG = "GG",
    XG = "XG",
    C = "C"
}
export interface LegacyInventoryDriverInterface {
    uid: string;
    slot: number;
    bridgeAddress: number;
    tag: number;
    size: BoxSizeName;
    isThermal?: boolean;
}
export interface LegacyHardwareInventoryWriteRequestInterface {
    serialNumber: string;
    migrationItemId: string;
    bridges: LegacyInventoryBridgeInterface[];
    drivers: LegacyInventoryDriverInterface[];
}
export interface LegacyHardwareInventoryWriteResponseInterface {
    ok: boolean;
    message?: string;
    errorStack?: string;
}
