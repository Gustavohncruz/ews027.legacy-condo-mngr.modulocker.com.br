import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusDeviceStatusService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    readSystemStatus(serialNumber: string): Promise<MessageBusResponse>;
}
