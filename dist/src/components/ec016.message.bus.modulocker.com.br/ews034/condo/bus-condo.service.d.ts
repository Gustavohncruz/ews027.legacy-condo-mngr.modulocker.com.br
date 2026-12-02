import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class Bus034CondoService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    getCondo(serialNumber: string): Promise<MessageBusResponse>;
    listAutoRenew(): Promise<MessageBusResponse>;
}
