export interface LegacyUpdateApkRequestInterface {
    serialNumber: string;
    idBatchUpdate?: string;
    url: string;
    filename: string;
}
export interface LegacyUpdateApkResponseInterface {
    ok: boolean;
    message?: string;
}
