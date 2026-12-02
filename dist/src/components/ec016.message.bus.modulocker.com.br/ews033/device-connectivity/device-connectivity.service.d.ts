import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { DeviceConnectivityBatchRequest } from "./device-connectivity.interface";
export declare class BusDeviceConnectivityService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    connectivityBatch(request: DeviceConnectivityBatchRequest): Promise<MessageBusResponse>;
}
