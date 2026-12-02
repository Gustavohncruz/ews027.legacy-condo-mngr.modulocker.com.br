import { ClientProxy } from "@nestjs/microservices";
import { LegacyInstallationRequestInterface, LegacyInstallationResponseInterface } from "./types/legacy-installation.interface";
export declare class BusLegacyInstallationService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    setInstallation(data: LegacyInstallationRequestInterface): Promise<LegacyInstallationResponseInterface>;
}
