import { ClientProxy } from "@nestjs/microservices";
import { MlswModulesReadRequestInterface, MlswModulesReadResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-modules.interface";
import { MlswModulesReportRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-modules-report.interface";
export declare class BusMlswModulesService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    readModules(data: MlswModulesReadRequestInterface): Promise<MlswModulesReadResultInterface | null>;
    reportModules(data: MlswModulesReportRequestInterface): Promise<boolean>;
}
