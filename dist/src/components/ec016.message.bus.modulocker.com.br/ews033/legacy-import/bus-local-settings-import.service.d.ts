import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { LegacyLocalSettingsImportRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews033/legacy-import/legacy-local-settings-import.interface";
export declare class BusLocalSettingsImportService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    importLocalSettings(request: LegacyLocalSettingsImportRequestInterface): Promise<MessageBusResponse>;
}
