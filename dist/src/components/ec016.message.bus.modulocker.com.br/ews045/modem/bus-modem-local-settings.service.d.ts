import { ClientProxy } from "@nestjs/microservices";
import { ModemLocalSettingsWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-local-settings.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusModemLocalSettingsService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeLocalSettings(data: ModemLocalSettingsWriteRequestInterface): Promise<MessageBusResponse>;
}
