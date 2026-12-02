export interface LegacyStatusCachedRequestInterface {
    serialNumbers: string[];
}
export interface LegacyStatusCachedItemInterface {
    serialNumber: string;
    at: string | null;
    status: Record<string, any> | null;
}
