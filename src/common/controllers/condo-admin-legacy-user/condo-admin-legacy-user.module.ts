import { Module } from "@nestjs/common";
import { CondoAdminServiceModule } from "src/common/services/delphi/condo-admin/condo-admin.module";
import {
    CondoAdminLegacyCondoController,
    CondoAdminLegacyUserController,
} from "./condo-admin-legacy-user.controller";

@Module({
    imports: [CondoAdminServiceModule],
    controllers: [CondoAdminLegacyCondoController, CondoAdminLegacyUserController],
})
export class CondoAdminLegacyUserControllerModule {}
