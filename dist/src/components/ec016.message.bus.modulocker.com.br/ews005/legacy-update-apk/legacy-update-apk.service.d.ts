import { ClientProxy } from "@nestjs/microservices";
import { LegacyUpdateApkRequestInterface, LegacyUpdateApkResponseInterface } from "./types/legacy-update-apk.interface";
export declare class BusLegacyUpdateApkService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    updateApk(data: LegacyUpdateApkRequestInterface): Promise<LegacyUpdateApkResponseInterface>;
}
