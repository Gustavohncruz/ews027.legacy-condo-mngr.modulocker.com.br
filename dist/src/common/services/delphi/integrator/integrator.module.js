"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntegratorServiceModule = void 0;
const common_1 = require("@nestjs/common");
const integrator_service_1 = require("./integrator.service");
const axios_1 = require("@nestjs/axios");
const integrator_core_service_1 = require("./integrator-core.service");
const integrator_user_service_1 = require("./integrator-user.service");
const integrator_user_mcm_service_1 = require("./integrator-user-mcm.service");
const integrator_mcm_service_1 = require("./integrator-mcm.service");
const integrator_transaction_service_1 = require("./integrator-transaction.service");
const mcm_http_client_helper_1 = require("../../../helper/mcm-http-client.helper");
let IntegratorServiceModule = class IntegratorServiceModule {
};
exports.IntegratorServiceModule = IntegratorServiceModule;
exports.IntegratorServiceModule = IntegratorServiceModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [axios_1.HttpModule,],
        providers: [
            integrator_service_1.IntegratorService,
            integrator_core_service_1.IntegratorCoreService,
            integrator_user_service_1.IntegratorUserService,
            integrator_user_mcm_service_1.IntegratorUserMcmService,
            integrator_mcm_service_1.IntegratorMcmService,
            integrator_transaction_service_1.IntegratorTransactionService,
            mcm_http_client_helper_1.McmHttpClientHelper,
        ],
        exports: [integrator_service_1.IntegratorService,]
    })
], IntegratorServiceModule);
//# sourceMappingURL=integrator.module.js.map