import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class Bus034EnrollTicketService {
    private readonly client;
    private readonly logger;
    private static readonly timeoutMs;
    constructor(client: ClientProxy);
    getTicket(serialNumber: string): Promise<MessageBusResponse>;
    findModulocker(ticket: string): Promise<MessageBusResponse>;
    private send;
}
