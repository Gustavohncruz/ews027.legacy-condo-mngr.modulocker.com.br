import { Module } from "@nestjs/common";
import { CondoAdminKpiServiceModule } from "src/common/services/delphi/condo-admin/condo-admin-kpi.module";
import { CondoAdminKpiController } from "./condo-admin-kpi.controller";

@Module({
    imports: [CondoAdminKpiServiceModule],
    controllers: [CondoAdminKpiController],
})
export class CondoAdminKpiControllerModule {}
