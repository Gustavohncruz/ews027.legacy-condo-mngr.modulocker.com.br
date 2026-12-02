import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppComplementStandardRequest } from "./app-complement.interface";
export declare class Bus034AppComplementService {
    private readonly client;
    private readonly logger;
    private static readonly timeoutMs;
    constructor(client: ClientProxy);
    standardOf(request: AppComplementStandardRequest): Promise<MessageBusResponse>;
}
