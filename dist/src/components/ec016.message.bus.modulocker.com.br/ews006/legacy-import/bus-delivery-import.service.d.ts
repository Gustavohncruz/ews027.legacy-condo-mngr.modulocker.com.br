import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { LegacyCondoDeliveryImportRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews006/legacy-import/legacy-delivery-import.interface";
export declare class BusDeliveryImportService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    importDelivery(request: LegacyCondoDeliveryImportRequestInterface): Promise<MessageBusResponse>;
}
