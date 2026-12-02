import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ModemBrokerSessionsRequestInterface } from "./modem-broker-sessions.interface";
export declare class BusModemBrokerSessionsService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    sessions(request: ModemBrokerSessionsRequestInterface): Promise<MessageBusResponse>;
}
