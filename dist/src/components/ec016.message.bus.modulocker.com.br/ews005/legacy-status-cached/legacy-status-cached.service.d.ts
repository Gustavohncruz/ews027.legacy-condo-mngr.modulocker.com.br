import { ClientProxy } from "@nestjs/microservices";
import { LegacyStatusCachedItemInterface } from "./types/legacy-status-cached.interface";
export declare class BusLegacyStatusCachedService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    read(serialNumbers: string[]): Promise<LegacyStatusCachedItemInterface[]>;
}
