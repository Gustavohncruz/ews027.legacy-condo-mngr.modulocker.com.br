import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppLoginRequest } from "./app-login.interface";
export declare class BusDelphiAppLoginService {
    private readonly client;
    private readonly logger;
    private static readonly timeoutMs;
    constructor(client: ClientProxy);
    login(request: AppLoginRequest): Promise<MessageBusResponse>;
    renewGuid(idUsuario: number): Promise<MessageBusResponse>;
    private send;
}
