import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusDelphiAppQrCodeService {
    private readonly client;
    private readonly logger;
    private static readonly timeoutMs;
    constructor(client: ClientProxy);
    resolve(ticket: string): Promise<MessageBusResponse>;
    private send;
}
