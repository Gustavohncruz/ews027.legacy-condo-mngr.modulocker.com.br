export interface PlatformMigrationProvisionResultRequestInterface {
    migrationItemId: string;
    serialNumber: string;
    success: boolean;
    message?: string;
    errorStack?: string;
}
export interface PlatformMigrationProvisionResultResponseInterface {
    ok: boolean;
}
