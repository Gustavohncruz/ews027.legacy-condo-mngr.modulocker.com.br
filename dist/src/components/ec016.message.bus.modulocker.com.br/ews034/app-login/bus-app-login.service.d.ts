import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppEnsureGuidRequest, AppLoginRequest, AppRenewGuidRequest } from "./app-login.interface";
export declare class Bus034AppLoginService {
    private readonly client;
    private readonly logger;
    private static readonly timeoutMs;
    constructor(client: ClientProxy);
    login(request: AppLoginRequest): Promise<MessageBusResponse>;
    ensureGuid(request: AppEnsureGuidRequest): Promise<MessageBusResponse>;
    renewGuid(request: AppRenewGuidRequest): Promise<MessageBusResponse>;
    private send;
}
