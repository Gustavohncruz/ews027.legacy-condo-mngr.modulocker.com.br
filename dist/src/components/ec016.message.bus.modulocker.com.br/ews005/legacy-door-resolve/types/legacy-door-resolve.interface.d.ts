export interface LegacyDoorResolveRequestInterface {
    serialNumber: string;
    tid: number;
    command: number;
    userId: number;
    boxTag: number;
}
export interface LegacyDoorResolveResponseInterface {
    ok: boolean;
    message?: string;
}
