import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { LegacyDeviceImportRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews008/legacy-import/legacy-device-import.interface";
export declare class BusDeviceImportService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    importDevice(request: LegacyDeviceImportRequestInterface): Promise<MessageBusResponse>;
}
