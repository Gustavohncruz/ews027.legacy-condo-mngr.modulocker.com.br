import { Module } from "@nestjs/common";
import { CondoAdminServiceModule } from "src/common/services/delphi/condo-admin/condo-admin.module";
import { CondoAdminCondoController } from "./condo-admin-condo.controller";

@Module({
    imports: [CondoAdminServiceModule],
    controllers: [CondoAdminCondoController],
})
export class CondoAdminCondoControllerModule {}
