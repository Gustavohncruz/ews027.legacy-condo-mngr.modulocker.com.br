import { DraftSettingsLegacy } from "src/components/ec010.types.modulocker.com.br/draft-settings/draft-settings";
import { ClientProxy } from "@nestjs/microservices";
export declare class BusLegacyDraftsettings {
    private readonly client;
    constructor(client: ClientProxy);
    update(serialNumber: string, settings: any): Promise<boolean>;
    read(serialNumber: string): Promise<DraftSettingsLegacy>;
}
