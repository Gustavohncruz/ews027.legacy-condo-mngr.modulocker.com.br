export interface LegacyInstallationRequestInterface {
    serialNumbers: string[];
    active: boolean;
}
export interface LegacyInstallationResponseInterface {
    ok: boolean;
    changed: string[];
    message?: string;
}
