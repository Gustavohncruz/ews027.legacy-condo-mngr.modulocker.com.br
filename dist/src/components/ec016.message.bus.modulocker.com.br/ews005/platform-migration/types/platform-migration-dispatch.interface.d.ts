export interface PlatformMigrationDispatchRequestInterface {
    serialNumber: string;
    targetSerialNumber?: string;
    migrationItemId: string;
    modulockerAuth: string;
    apk: {
        url: string;
        signUrl: string;
    };
    feedbackBaseUrl?: string;
    broker: {
        user: string;
        password: string;
        url: string;
        port: number;
    };
}
export interface PlatformMigrationDispatchResponseInterface {
    ok: boolean;
    message?: string;
}
