import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppUserSaveRequest } from "./app-user-save.interface";
import { AppUserPhoneChangeRequest } from "./app-user-phone-change.interface";
export declare class BusDelphiAppUserService {
    private readonly client;
    private readonly logger;
    private static readonly timeoutMs;
    constructor(client: ClientProxy);
    save(request: AppUserSaveRequest): Promise<MessageBusResponse>;
    changePhone(request: AppUserPhoneChangeRequest): Promise<MessageBusResponse>;
    private send;
}
