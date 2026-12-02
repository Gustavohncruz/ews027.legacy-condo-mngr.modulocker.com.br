"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminKpiControllerModule = void 0;
const common_1 = require("@nestjs/common");
const condo_admin_kpi_module_1 = require("../../services/delphi/condo-admin/condo-admin-kpi.module");
const condo_admin_kpi_controller_1 = require("./condo-admin-kpi.controller");
let CondoAdminKpiControllerModule = class CondoAdminKpiControllerModule {
};
exports.CondoAdminKpiControllerModule = CondoAdminKpiControllerModule;
exports.CondoAdminKpiControllerModule = CondoAdminKpiControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [condo_admin_kpi_module_1.CondoAdminKpiServiceModule],
        controllers: [condo_admin_kpi_controller_1.CondoAdminKpiController],
    })
], CondoAdminKpiControllerModule);
//# sourceMappingURL=condo-admin-kpi.module.js.map