"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageBusCtrlModule = void 0;
const common_1 = require("@nestjs/common");
const condo_module_1 = require("./condo/condo.module");
const modulocker_module_1 = require("./modulocker/modulocker.module");
const complementDefault_module_1 = require("./complementDefault/complementDefault.module");
const user_module_1 = require("./user/user.module");
const module_module_1 = require("./module/module.module");
const transaction_module_1 = require("./transaction/transaction.module");
const legacy_import_module_1 = require("./legacy-import/legacy-import.module");
const app_bff_module_1 = require("./app-bff/app-bff.module");
const bus_integrator_module_1 = require("./integrator/bus-integrator.module");
const test_support_module_1 = require("./test-support/test-support.module");
let MessageBusCtrlModule = class MessageBusCtrlModule {
};
exports.MessageBusCtrlModule = MessageBusCtrlModule;
exports.MessageBusCtrlModule = MessageBusCtrlModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            condo_module_1.BusCondoControllerModule,
            modulocker_module_1.BusModulockerControllerModule,
            module_module_1.BusModuleControllerModule,
            user_module_1.BusUserControllerModule,
            complementDefault_module_1.BusComplementDefaultControllerModule,
            transaction_module_1.BusTransactionControllerModule,
            legacy_import_module_1.BusLegacyImportControllerModule,
            app_bff_module_1.BusAppBffControllerModule,
            bus_integrator_module_1.BusIntegratorModule,
            ...(process.env.TEST_SUPPORT_ENABLED === 'true' ? [test_support_module_1.BusTestSupportControllerModule] : []),
        ]
    })
], MessageBusCtrlModule);
//# sourceMappingURL=mb-controller.module.js.map