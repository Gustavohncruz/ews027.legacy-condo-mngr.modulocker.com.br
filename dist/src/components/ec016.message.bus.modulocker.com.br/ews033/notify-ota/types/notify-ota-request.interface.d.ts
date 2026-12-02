export interface NotifyOtaRequestInterface {
    serialNumber: string;
    idBatchUpdate?: string;
    url: string;
    filename: string;
    scheduledAt?: number;
    headers?: Record<string, string>;
    version?: string;
}
