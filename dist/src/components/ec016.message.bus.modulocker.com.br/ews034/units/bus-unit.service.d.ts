import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class Bus034UnitService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    getUnit(id: string): Promise<MessageBusResponse>;
}
