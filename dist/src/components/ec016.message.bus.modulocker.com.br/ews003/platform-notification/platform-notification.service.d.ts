import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { PlatformNotificationRequestInterface } from "./platform-notification.interface";
export declare class BusPlatformNotificationService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    request(payload: PlatformNotificationRequestInterface): Promise<MessageBusResponse>;
}
