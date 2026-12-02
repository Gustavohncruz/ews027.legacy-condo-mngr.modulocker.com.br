import { Module } from "@nestjs/common";
import { RegistryCatalogService } from "./registry-catalog.service";
import { RegistryQueryService } from "./registry-query.service";
import { RegistryCommandService } from "./registry-command.service";
import { RegistryDeviceService } from "./registry-device.service";
import { ModulockerDispatchStatusService } from "../condo-admin/modulocker-dispatch-status.service";
import { CondoAdminModulockerUsersSendService } from "../condo-admin/condo-admin-modulocker-users-send.service";

/** A manutenção do cadastro legado que o MCMManut fazia. */
@Module({
    providers: [
        RegistryCatalogService,
        RegistryQueryService,
        RegistryCommandService,
        RegistryDeviceService,
        ModulockerDispatchStatusService,
        CondoAdminModulockerUsersSendService,
    ],
    exports: [RegistryCatalogService, RegistryQueryService, RegistryCommandService, RegistryDeviceService],
})
export class CondoAdminRegistryServiceModule {}
