import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { DeliveryCreateFailuresRequest } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-create-failures.interface";
export declare class BusDeliveryCreateFailuresService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    list(request: DeliveryCreateFailuresRequest): Promise<MessageBusResponse>;
    private call;
}
