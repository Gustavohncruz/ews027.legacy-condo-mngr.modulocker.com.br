import { ClientProxy } from "@nestjs/microservices";
import { IotNotifyInterface } from "src/components/ec010.types.modulocker.com.br/ews033/iot-notify/iot-notify.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusDeviceKeepaliveService {
    private readonly client;
    constructor(client: ClientProxy);
    notify(data: IotNotifyInterface): Promise<MessageBusResponse>;
}
