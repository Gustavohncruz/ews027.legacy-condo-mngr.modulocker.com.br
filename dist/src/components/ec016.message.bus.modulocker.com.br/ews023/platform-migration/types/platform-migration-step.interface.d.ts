export interface PlatformMigrationStepRequestInterface {
    migrationItemId: string;
    step: string;
    at: string;
    percent?: number;
    message?: string;
}
export interface PlatformMigrationStepResponseInterface {
    ok: boolean;
}
