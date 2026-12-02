import { ClientProxy } from "@nestjs/microservices";
import { LegacyHardwareInventoryWriteRequestInterface, LegacyHardwareInventoryWriteResponseInterface } from "./types/legacy-hardware-inventory.interface";
export declare class BusLegacyHardwareInventoryService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    write(data: LegacyHardwareInventoryWriteRequestInterface): Promise<LegacyHardwareInventoryWriteResponseInterface>;
}
