import { ClientProxy } from "@nestjs/microservices";
import { DeviceTEFSettingsInterface } from "src/components/ec010.types.modulocker.com.br/payment-gateway/device-settings/device-tef-settings.interface";
export declare class BusTerminalSettingsService {
    private readonly client;
    constructor(client: ClientProxy);
    writeSettings(data: DeviceTEFSettingsInterface): Promise<any>;
}
