import { ClientProxy } from "@nestjs/microservices";
import { DraftSettingsLegacy } from "src/components/ec010.types.modulocker.com.br/draft-settings/draft-settings";
export declare class BusDraftSettingsService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    read(serialNumber: string): Promise<DraftSettingsLegacy | undefined>;
    readMany(serialNumbers: string[]): Promise<{
        read: DraftSettingsLegacy[];
        pending: string[];
    }>;
}
