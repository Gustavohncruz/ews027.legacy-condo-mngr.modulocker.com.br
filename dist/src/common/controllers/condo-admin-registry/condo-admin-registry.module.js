"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminRegistryControllerModule = void 0;
const common_1 = require("@nestjs/common");
const condo_admin_registry_module_1 = require("../../services/delphi/condo-admin-registry/condo-admin-registry.module");
const condo_admin_module_1 = require("../../services/delphi/condo-admin/condo-admin.module");
const condo_admin_registry_controller_1 = require("./condo-admin-registry.controller");
let CondoAdminRegistryControllerModule = class CondoAdminRegistryControllerModule {
};
exports.CondoAdminRegistryControllerModule = CondoAdminRegistryControllerModule;
exports.CondoAdminRegistryControllerModule = CondoAdminRegistryControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [condo_admin_registry_module_1.CondoAdminRegistryServiceModule, condo_admin_module_1.CondoAdminServiceModule],
        controllers: [condo_admin_registry_controller_1.CondoAdminRegistryController],
    })
], CondoAdminRegistryControllerModule);
//# sourceMappingURL=condo-admin-registry.module.js.map