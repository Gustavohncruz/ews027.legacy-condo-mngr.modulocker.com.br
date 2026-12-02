"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UseCaseModule = void 0;
const common_1 = require("@nestjs/common");
const cahta_ticket_module_1 = require("./cahta-ticket/cahta-ticket.module");
const modulocker_controller_module_1 = require("./modulocker/modulocker-controller.module");
const condo_module_1 = require("./condo/condo.module");
const complementDefault_controller_module_1 = require("./complementDefault/complementDefault-controller.module");
const module_controller_module_1 = require("./module/module-controller.module");
const complement_controller_module_1 = require("./complement/complement-controller.module");
const user_controller_module_1 = require("./user/user-controller.module");
const transaction_module_1 = require("./transaction/transaction.module");
const notifmcm_module_1 = require("./notifmcm/notifmcm.module");
const legacy_delivery_module_1 = require("./legacy-delivery/legacy-delivery.module");
const legacy_inspection_module_1 = require("./legacy-inspection/legacy-inspection.module");
const condo_admin_user_module_1 = require("./condo-admin-user/condo-admin-user.module");
const condo_admin_modulocker_module_1 = require("./condo-admin-modulocker/condo-admin-modulocker.module");
const condo_admin_condo_module_1 = require("./condo-admin-condo/condo-admin-condo.module");
const condo_admin_kpi_module_1 = require("./condo-admin-kpi/condo-admin-kpi.module");
const condo_admin_registry_module_1 = require("./condo-admin-registry/condo-admin-registry.module");
const condo_admin_legacy_user_module_1 = require("./condo-admin-legacy-user/condo-admin-legacy-user.module");
const frontend_cad_user_module_1 = require("./frontend-cad-user/frontend-cad-user.module");
let UseCaseModule = class UseCaseModule {
};
exports.UseCaseModule = UseCaseModule;
exports.UseCaseModule = UseCaseModule = __decorate([
    (0, common_1.Module)({
        imports: [
            modulocker_controller_module_1.ModulockerControllerModule,
            cahta_ticket_module_1.CahtaTicketCtrlModule,
            condo_module_1.CondoControllerModule,
            complementDefault_controller_module_1.ComplementDefaultControllerModule,
            module_controller_module_1.ModuleControllerModule,
            complement_controller_module_1.ComplementControllerModule,
            user_controller_module_1.UserControllerModule,
            transaction_module_1.TransactionControllerModule,
            notifmcm_module_1.NotifMcmControllerModule,
            legacy_delivery_module_1.LegacyDeliveryControllerModule,
            legacy_inspection_module_1.LegacyInspectionControllerModule,
            condo_admin_user_module_1.CondoAdminUserControllerModule,
            condo_admin_modulocker_module_1.CondoAdminModulockerControllerModule,
            condo_admin_condo_module_1.CondoAdminCondoControllerModule,
            condo_admin_kpi_module_1.CondoAdminKpiControllerModule,
            condo_admin_registry_module_1.CondoAdminRegistryControllerModule,
            condo_admin_legacy_user_module_1.CondoAdminLegacyUserControllerModule,
            frontend_cad_user_module_1.FrontendCadUserControllerModule
        ]
    })
], UseCaseModule);
//# sourceMappingURL=use-case.module.js.map