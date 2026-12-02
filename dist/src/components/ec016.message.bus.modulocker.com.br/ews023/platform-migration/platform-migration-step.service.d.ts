import { ClientProxy } from "@nestjs/microservices";
import { PlatformMigrationStepRequestInterface } from "./types/platform-migration-step.interface";
export declare class BusPlatformMigrationStepService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    report(data: PlatformMigrationStepRequestInterface): Promise<boolean>;
}
