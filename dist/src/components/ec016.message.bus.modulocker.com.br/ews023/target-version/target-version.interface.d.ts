export interface TargetVersionEntry {
    kind: string;
    deviceType: string | null;
    version: string;
    hash: string | null;
    publishedAt: string | null;
}
export interface TargetVersionRequest {
    deviceTypes?: string[];
    kind?: string;
}
export interface TargetVersionResult {
    items: TargetVersionEntry[];
}
