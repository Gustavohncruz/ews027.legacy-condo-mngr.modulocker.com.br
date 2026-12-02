import { ClientProxy } from "@nestjs/microservices";
import { TargetVersionEntry, TargetVersionRequest } from "./target-version.interface";
export declare class Bus023TargetVersionService {
    private readonly client;
    private static readonly ttlMs;
    private readonly logger;
    private entries?;
    private carregadoEm;
    constructor(client: ClientProxy);
    getTargetVersions(request?: TargetVersionRequest): Promise<TargetVersionEntry[] | undefined>;
}
