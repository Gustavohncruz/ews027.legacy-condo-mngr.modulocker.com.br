import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusDelphiAppComplementService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    readStandard(idMcm: number): Promise<MessageBusResponse>;
}
