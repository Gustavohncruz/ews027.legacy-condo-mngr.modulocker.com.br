import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ChatSessionCreateRequest } from "./chat-session.interface";
export declare class Bus034ChatSessionService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    createSession(data: ChatSessionCreateRequest): Promise<MessageBusResponse>;
}
