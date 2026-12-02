import { Module } from "@nestjs/common";
import { MssqlStatController } from "./mssql-stat.controller";
import { MssqlMetricsModule } from "src/common/services/delphi/mssql-stats/mssql-stats.module";

@Module({
    imports: [
        MssqlMetricsModule
    ],
    controllers: [
        MssqlStatController
    ],
})
export class MssqlControllerMod {}