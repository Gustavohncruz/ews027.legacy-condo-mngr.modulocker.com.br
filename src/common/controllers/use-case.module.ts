import { Module } from "@nestjs/common";
import { CahtaTicketCtrlModule } from "./cahta-ticket/cahta-ticket.module";
import { ModulockerControllerModule } from "./modulocker/modulocker-controller.module";
import { CondoControllerModule } from "./condo/condo.module";
import { ComplementDefaultControllerModule } from "./complementDefault/complementDefault-controller.module";
import { ModuleControllerModule } from "./module/module-controller.module";
import { ComplementControllerModule } from "./complement/complement-controller.module";
import { UserControllerModule } from "./user/user-controller.module";
import { TransactionControllerModule } from "./transaction/transaction.module";
import { NotifMcmControllerModule } from "./notifmcm/notifmcm.module";
import { LegacyDeliveryControllerModule } from "./legacy-delivery/legacy-delivery.module";
import { LegacyInspectionControllerModule } from "./legacy-inspection/legacy-inspection.module";
import { CondoAdminUserControllerModule } from "./condo-admin-user/condo-admin-user.module";
import { CondoAdminModulockerControllerModule } from "./condo-admin-modulocker/condo-admin-modulocker.module";
import { CondoAdminCondoControllerModule } from "./condo-admin-condo/condo-admin-condo.module";
import { CondoAdminKpiControllerModule } from "./condo-admin-kpi/condo-admin-kpi.module";
import { CondoAdminRegistryControllerModule } from "./condo-admin-registry/condo-admin-registry.module";
import { CondoAdminLegacyUserControllerModule } from "./condo-admin-legacy-user/condo-admin-legacy-user.module";
import { FrontendCadUserControllerModule } from "./frontend-cad-user/frontend-cad-user.module";

@Module({
    imports:[
        ModulockerControllerModule,
        CahtaTicketCtrlModule,
        CondoControllerModule,
        ComplementDefaultControllerModule,
        ModuleControllerModule,
        ComplementControllerModule,
        UserControllerModule,
        TransactionControllerModule,
        NotifMcmControllerModule,    
        LegacyDeliveryControllerModule,
        LegacyInspectionControllerModule,
        CondoAdminUserControllerModule,
        CondoAdminModulockerControllerModule,
        CondoAdminCondoControllerModule,
        CondoAdminKpiControllerModule,
        CondoAdminRegistryControllerModule,
        CondoAdminLegacyUserControllerModule,
        FrontendCadUserControllerModule
    ]
})
export class UseCaseModule {}