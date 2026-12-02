import { ClientProxy } from "@nestjs/microservices";
export declare class MlCondoLegacyStatusService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    getMlCondoLegacyStatus(serialNumber: string): Promise<any>;
    isServiceHealthy(): Promise<boolean>;
}
