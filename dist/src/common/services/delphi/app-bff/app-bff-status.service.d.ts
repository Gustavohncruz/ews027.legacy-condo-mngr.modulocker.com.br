import { DataSource } from "typeorm";
export declare class AppBffStatusService {
    private readonly dataSource;
    private static readonly RENEW_REQUESTED;
    private static readonly RENEW_FALLBACK;
    private static readonly FIRST_VERSION_WITH_RENEW;
    constructor(dataSource: DataSource);
    appVersionOf(requesterId?: string): Promise<string>;
    translate(status: unknown, appVersion: string): string;
}
