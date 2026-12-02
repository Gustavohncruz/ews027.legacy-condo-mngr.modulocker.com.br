import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { CondoAdminKpiCron } from "./condo-admin-kpi/condo-admin-kpi.cron";
import { CondoAdminKpiServiceModule } from "src/common/services/delphi/condo-admin/condo-admin-kpi.module";
import { RedisLockModule } from "src/common/providers/redis-lock/redis-lock.module";

@Module({
    imports:[
        ScheduleModule.forRoot({

        }),
        CondoAdminKpiServiceModule,
        RedisLockModule,
    ],
    providers: [
        CondoAdminKpiCron,
    ]
})
export class CronJobsModule {}
