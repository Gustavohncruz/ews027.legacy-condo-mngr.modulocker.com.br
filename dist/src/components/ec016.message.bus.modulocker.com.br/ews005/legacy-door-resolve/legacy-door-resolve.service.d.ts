import { ClientProxy } from "@nestjs/microservices";
import { LegacyDoorResolveRequestInterface, LegacyDoorResolveResponseInterface } from "./types/legacy-door-resolve.interface";
export declare class BusLegacyDoorResolveService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    resolve(data: LegacyDoorResolveRequestInterface): Promise<LegacyDoorResolveResponseInterface>;
}
