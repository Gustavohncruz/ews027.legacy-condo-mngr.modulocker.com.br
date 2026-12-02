import { ClientProxy } from "@nestjs/microservices";
import { IotNotifyInterface } from "src/components/ec010.types.modulocker.com.br/ews033/iot-notify/iot-notify.interface";
export declare class BusEventsService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    createEvents(data: IotNotifyInterface): Promise<boolean>;
}
