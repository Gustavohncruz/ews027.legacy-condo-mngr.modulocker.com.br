import { ClientProxy } from "@nestjs/microservices";
import { PlatformMigrationDispatchRequestInterface, PlatformMigrationDispatchResponseInterface } from "./types/platform-migration-dispatch.interface";
export declare class BusPlatformMigrationDispatchService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    dispatch(data: PlatformMigrationDispatchRequestInterface): Promise<PlatformMigrationDispatchResponseInterface>;
}
