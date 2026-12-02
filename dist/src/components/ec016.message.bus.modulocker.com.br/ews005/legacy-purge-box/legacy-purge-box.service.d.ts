import { ClientProxy } from "@nestjs/microservices";
import { LegacyPurgeBoxRequestInterface, LegacyPurgeBoxResponseInterface } from "./types/legacy-purge-box.interface";
export declare class BusLegacyPurgeBoxService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    purgeBox(data: LegacyPurgeBoxRequestInterface): Promise<LegacyPurgeBoxResponseInterface>;
}
