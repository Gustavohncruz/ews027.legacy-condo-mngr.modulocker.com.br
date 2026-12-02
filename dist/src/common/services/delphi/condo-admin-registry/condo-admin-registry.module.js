"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminRegistryServiceModule = void 0;
const common_1 = require("@nestjs/common");
const registry_catalog_service_1 = require("./registry-catalog.service");
const registry_query_service_1 = require("./registry-query.service");
const registry_command_service_1 = require("./registry-command.service");
const registry_device_service_1 = require("./registry-device.service");
const modulocker_dispatch_status_service_1 = require("../condo-admin/modulocker-dispatch-status.service");
const condo_admin_modulocker_users_send_service_1 = require("../condo-admin/condo-admin-modulocker-users-send.service");
let CondoAdminRegistryServiceModule = class CondoAdminRegistryServiceModule {
};
exports.CondoAdminRegistryServiceModule = CondoAdminRegistryServiceModule;
exports.CondoAdminRegistryServiceModule = CondoAdminRegistryServiceModule = __decorate([
    (0, common_1.Module)({
        providers: [
            registry_catalog_service_1.RegistryCatalogService,
            registry_query_service_1.RegistryQueryService,
            registry_command_service_1.RegistryCommandService,
            registry_device_service_1.RegistryDeviceService,
            modulocker_dispatch_status_service_1.ModulockerDispatchStatusService,
            condo_admin_modulocker_users_send_service_1.CondoAdminModulockerUsersSendService,
        ],
        exports: [registry_catalog_service_1.RegistryCatalogService, registry_query_service_1.RegistryQueryService, registry_command_service_1.RegistryCommandService, registry_device_service_1.RegistryDeviceService],
    })
], CondoAdminRegistryServiceModule);
//# sourceMappingURL=condo-admin-registry.module.js.map