import { ClientProxy } from "@nestjs/microservices";
import { PlatformMigrationProvisionResultRequestInterface } from "./types/platform-migration-provision-result.interface";
export declare class BusPlatformMigrationProvisionResultService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    report(data: PlatformMigrationProvisionResultRequestInterface): Promise<boolean>;
}
