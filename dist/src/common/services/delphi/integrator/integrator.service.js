"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntegratorService = void 0;
const common_1 = require("@nestjs/common");
const integrator_core_service_1 = require("./integrator-core.service");
const integrator_user_service_1 = require("./integrator-user.service");
const integrator_user_mcm_service_1 = require("./integrator-user-mcm.service");
const integrator_mcm_service_1 = require("./integrator-mcm.service");
const integrator_transaction_service_1 = require("./integrator-transaction.service");
let IntegratorService = class IntegratorService {
    constructor(coreService, userService, userMcmService, mcmService, transactionService) {
        this.coreService = coreService;
        this.userService = userService;
        this.userMcmService = userMcmService;
        this.mcmService = mcmService;
        this.transactionService = transactionService;
    }
    IntegratorUpdate(payload) {
        return this.coreService.IntegratorUpdate(payload);
    }
    IntegratorDelete(uuidIntegrador) {
        return this.coreService.IntegratorDelete(uuidIntegrador);
    }
    IntegratorUserInsert(payload) {
        return this.userService.IntegratorUserInsert(payload);
    }
    IntegratorUserUpdate(payload) {
        return this.userService.IntegratorUserUpdate(payload);
    }
    IntegratorUserDelete(uuid) {
        return this.userService.IntegratorUserDelete(uuid);
    }
    IntegratorUserQTD(payload) {
        return this.userService.IntegratorUserQTD(payload);
    }
    IntegratorUserSearch(payload) {
        return this.userService.IntegratorUserSearch(payload);
    }
    IntegratorAddUserToMCM(payload) {
        return this.userMcmService.IntegratorAddUserToMCM(payload);
    }
    IntegratorUpdateUserToMCM(payload) {
        return this.userMcmService.IntegratorUpdateUserToMCM(payload);
    }
    IntegratorUserToMcmDelete(uuidUsuarioMCM) {
        return this.userMcmService.IntegratorUserToMcmDelete(uuidUsuarioMCM);
    }
    IntegratorMCMSearch(payload) {
        return this.mcmService.IntegratorMCMSearch(payload);
    }
    IntegratorGetStatus(uuidMcm) {
        return this.mcmService.IntegratorGetStatus(uuidMcm);
    }
    IntegratorTransactionQTD(payload) {
        return this.transactionService.IntegratorTransactionQTD(payload);
    }
    IntegradorTransactions(payload) {
        return this.transactionService.IntegradorTransactions(payload);
    }
    IntegradorTransactionRenew(payload) {
        return this.transactionService.IntegradorTransactionRenew(payload);
    }
    IntegratorTransactionPending(payload) {
        return this.transactionService.IntegratorTransactionPending(payload);
    }
    IntegratorTransactionDelete(payload) {
        return this.transactionService.IntegratorTransactionDelete(payload);
    }
};
exports.IntegratorService = IntegratorService;
exports.IntegratorService = IntegratorService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [integrator_core_service_1.IntegratorCoreService,
        integrator_user_service_1.IntegratorUserService,
        integrator_user_mcm_service_1.IntegratorUserMcmService,
        integrator_mcm_service_1.IntegratorMcmService,
        integrator_transaction_service_1.IntegratorTransactionService])
], IntegratorService);
//# sourceMappingURL=integrator.service.js.map