export type FirmwareUpdateDeviceType = 'CONTROLLER' | 'POWER_MODULE';
export interface FirmwareUpdateNotifyRequestInterface {
    serialNumber: string;
    idBatchUpdate?: string;
    deviceType: FirmwareUpdateDeviceType;
    url: string;
    signUrl: string;
    filename: string;
    version: string;
    zipSha256: string;
}
