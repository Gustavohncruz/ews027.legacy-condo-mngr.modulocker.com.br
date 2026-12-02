import { ClientProxy } from "@nestjs/microservices";
import { MlSetConnStatusInterface } from "src/components/ec010.types.modulocker.com.br/ews026/conn-cache/ml-set-conn-status.interface";
export declare class BusMlLegacyCacheService {
    private readonly client;
    constructor(client: ClientProxy);
    setCacheConnStatus(data: MlSetConnStatusInterface): Promise<any>;
}
