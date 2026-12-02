import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppUserSaveRequest } from "./app-user-save.interface";
import { AppUserReadRequest } from "./app-user-read.interface";
import { AppUserAddToCondoRequest } from "./app-user-add-to-condo.interface";
import { AppUserPhoneChangeRequest } from "./app-user-phone-change.interface";
export declare class Bus034AppUserService {
    private readonly client;
    private readonly logger;
    private static readonly timeoutMs;
    private static readonly readTimeoutMs;
    constructor(client: ClientProxy);
    read(request: AppUserReadRequest): Promise<MessageBusResponse>;
    addToCondo(request: AppUserAddToCondoRequest): Promise<MessageBusResponse>;
    save(request: AppUserSaveRequest): Promise<MessageBusResponse>;
    changePhone(request: AppUserPhoneChangeRequest): Promise<MessageBusResponse>;
}
