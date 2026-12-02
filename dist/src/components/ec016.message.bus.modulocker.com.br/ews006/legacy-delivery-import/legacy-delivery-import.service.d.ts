import { ClientProxy } from "@nestjs/microservices";
import { LegacyDeliveryImportRequestInterface, LegacyDeliveryImportResponseInterface } from "./types/legacy-delivery-import.interface";
export declare class BusLegacyDeliveryImportService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    importBatch(data: LegacyDeliveryImportRequestInterface): Promise<LegacyDeliveryImportResponseInterface>;
}
