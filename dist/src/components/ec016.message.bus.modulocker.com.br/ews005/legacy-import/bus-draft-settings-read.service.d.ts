import { ClientProxy } from "@nestjs/microservices";
import { LegacyDraftSettingsReadItemInterface } from "src/components/ec010.types.modulocker.com.br/ews005/legacy-import/legacy-draft-settings-read.interface";
export declare class BusDraftSettingsReadService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    findBySerials(serialNumbers: string[]): Promise<LegacyDraftSettingsReadItemInterface[]>;
}
