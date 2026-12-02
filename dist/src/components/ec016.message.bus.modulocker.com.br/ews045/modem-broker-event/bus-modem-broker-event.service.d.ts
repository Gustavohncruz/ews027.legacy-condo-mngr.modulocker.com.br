import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ModemBrokerEventWriteRequestInterface } from "./modem-broker-event.interface";
export declare class BusModemBrokerEventService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeEvent(data: ModemBrokerEventWriteRequestInterface): Promise<MessageBusResponse>;
}
