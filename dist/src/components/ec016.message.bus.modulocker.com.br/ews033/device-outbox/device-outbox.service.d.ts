import { ClientProxy } from "@nestjs/microservices";
import { DeviceOutboxPublishInterface } from "src/components/ec010.types.modulocker.com.br/ews033/device-outbox/device-outbox-publish.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusDeviceOutboxService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    publish(data: DeviceOutboxPublishInterface): Promise<MessageBusResponse>;
    discardPending(data: {
        serialNumber: string;
        reason: string;
    }): Promise<MessageBusResponse>;
}
