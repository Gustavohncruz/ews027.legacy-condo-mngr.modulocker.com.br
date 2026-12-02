import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class Bus034AgentService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    getAgentCondos(userId: string): Promise<MessageBusResponse>;
}
