import { Module } from "@nestjs/common";
import { CondoAdminRegistryServiceModule } from "src/common/services/delphi/condo-admin-registry/condo-admin-registry.module";
import { CondoAdminServiceModule } from "src/common/services/delphi/condo-admin/condo-admin.module";
import { CondoAdminRegistryController } from "./condo-admin-registry.controller";

@Module({
    imports: [CondoAdminRegistryServiceModule, CondoAdminServiceModule],
    controllers: [CondoAdminRegistryController],
})
export class CondoAdminRegistryControllerModule {}
