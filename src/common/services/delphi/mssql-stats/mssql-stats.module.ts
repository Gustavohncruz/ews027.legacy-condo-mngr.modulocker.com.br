import { Module } from "@nestjs/common";
import { MssqlMetricsService } from "./mssql-stats.service";
import { DatabaseModule } from "src/common/providers/database/database.module";

@Module({
    imports: [
        DatabaseModule
    ],
    providers: [
        MssqlMetricsService
    ],
    exports: [
        MssqlMetricsService
    ]
})
export class MssqlMetricsModule {}