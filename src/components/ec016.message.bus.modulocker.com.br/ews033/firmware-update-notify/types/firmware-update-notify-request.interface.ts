export type FirmwareUpdateDeviceType = 'CONTROLLER' | 'POWER_MODULE';

export interface FirmwareUpdateNotifyRequestInterface {
    serialNumber: string;
    /** Lote que originou a ordem; volta em cada etapa da trilha. Ausente na notificacao avulsa. */
    idBatchUpdate?: string;
    deviceType: FirmwareUpdateDeviceType;
    url: string;
    signUrl: string;
    filename: string;
    version: string;
    zipSha256: string;
}
