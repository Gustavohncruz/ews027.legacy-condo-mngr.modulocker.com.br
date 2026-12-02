import { ClientProxy } from "@nestjs/microservices";
import { InstalledModulocker } from "./installed-park.interface";
export declare class Bus034InstalledParkService {
    private readonly client;
    private readonly logger;
    private static readonly ttlMs;
    private serials?;
    private modulockers?;
    private inactiveSerials?;
    private carregadoEm;
    constructor(client: ClientProxy);
    getInstalledSerials(): Promise<Set<string> | undefined>;
    getInstalledModulockers(): Promise<Map<string, InstalledModulocker> | undefined>;
    getInactiveSerials(): Promise<Set<string> | undefined>;
    private carrega;
}
