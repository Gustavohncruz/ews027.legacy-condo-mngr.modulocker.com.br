import { Module } from "@nestjs/common";
import { CondoAdminServiceModule } from "src/common/services/delphi/condo-admin/condo-admin.module";
import { CondoAdminModulockerController } from "./condo-admin-modulocker.controller";

@Module({
    imports: [CondoAdminServiceModule],
    controllers: [CondoAdminModulockerController],
})
export class CondoAdminModulockerControllerModule {}
