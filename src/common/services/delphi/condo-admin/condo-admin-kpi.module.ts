import { Module } from "@nestjs/common";
import { MessageBusModule } from "src/components/ec016.message.bus.modulocker.com.br/message-bus.module";
import { CondoAdminKpiService } from "./condo-admin-kpi.service";

/** Os KPIs da gestão do condomínio: o cálculo do cron e a leitura do controller. */
@Module({
    imports: [MessageBusModule],
    providers: [CondoAdminKpiService],
    exports: [CondoAdminKpiService],
})
export class CondoAdminKpiServiceModule {}
