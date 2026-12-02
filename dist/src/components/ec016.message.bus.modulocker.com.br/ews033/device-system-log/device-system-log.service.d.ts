import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { DeviceSystemLogTailRequest } from "src/components/ec010.types.modulocker.com.br/ews033/device-system-log/device-system-log.interface";
export declare class BusDeviceSystemLogService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    tail(request: DeviceSystemLogTailRequest): Promise<MessageBusResponse>;
}
