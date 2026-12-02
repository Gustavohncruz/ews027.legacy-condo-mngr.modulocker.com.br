import { ClientProxy } from "@nestjs/microservices";
import { DoorLeftOpenedResolveRequestInterface } from "./types/door-leftopened-resolve-request.interface";
import { DoorLeftOpenedResolveResponse } from "./types/door-leftopened-resolve-response.interface";
export declare class BusDoorLeftOpenedResolveService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    resolve(data: DoorLeftOpenedResolveRequestInterface): Promise<DoorLeftOpenedResolveResponse>;
}
