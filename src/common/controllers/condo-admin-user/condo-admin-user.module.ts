import { Module } from "@nestjs/common";
import { CondoAdminServiceModule } from "src/common/services/delphi/condo-admin/condo-admin.module";
import { CondoAdminUserController } from "./condo-admin-user.controller";

@Module({
    imports: [CondoAdminServiceModule],
    controllers: [CondoAdminUserController],
})
export class CondoAdminUserControllerModule {}
