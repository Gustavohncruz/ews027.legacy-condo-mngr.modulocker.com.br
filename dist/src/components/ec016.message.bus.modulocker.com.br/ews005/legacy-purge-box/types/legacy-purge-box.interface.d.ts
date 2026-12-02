export interface LegacyPurgeBoxRequestInterface {
    serialNumber: string;
    tid: number;
    box: number;
}
export interface LegacyPurgeBoxResponseInterface {
    ok: boolean;
    message?: string;
}
