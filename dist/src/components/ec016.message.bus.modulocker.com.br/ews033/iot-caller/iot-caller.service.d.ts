import { ClientProxy } from "@nestjs/microservices";
import { IotCallerRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews033/iot-caller/iot-caller-request.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusIotCallerService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeDeviceSettings(data: IotCallerRequestInterface): Promise<boolean>;
    writeCondoUnits(data: IotCallerRequestInterface): Promise<MessageBusResponse>;
    updateBoxesAttribute(data: IotCallerRequestInterface): Promise<boolean>;
    updateCondoUnits(data: IotCallerRequestInterface): Promise<MessageBusResponse>;
    condoFullResync(data: Pick<IotCallerRequestInterface, 'serialNumber'>): Promise<MessageBusResponse>;
    readLocalSettings(data: Pick<IotCallerRequestInterface, 'serialNumber'>): Promise<MessageBusResponse>;
}
