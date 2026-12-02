export interface PlatformActionRequestInterface {
    indicator: string;
    action: string;
    ids: string[];
    requestedBy?: string;
    requestedByName?: string;
    requestedByEmail?: string;
    params?: Record<string, unknown>;
}
export interface PlatformActionItemResultInterface {
    id: string;
    success: boolean;
    message: string | null;
}
export interface PlatformActionResultInterface {
    indicator: string;
    action: string;
    requested: number;
    succeeded: number;
    failed: number;
    results: PlatformActionItemResultInterface[];
}
