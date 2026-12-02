import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../message-bus-response.interface";
import { SmsActivationTokenRequest } from "./types/sms.interface";
export declare class BusSmsService {
    private readonly client;
    private readonly logger;
    private static readonly TIMEOUT_MS;
    constructor(client: ClientProxy);
    sendActivationToken(request: SmsActivationTokenRequest): Promise<MessageBusResponse>;
}
