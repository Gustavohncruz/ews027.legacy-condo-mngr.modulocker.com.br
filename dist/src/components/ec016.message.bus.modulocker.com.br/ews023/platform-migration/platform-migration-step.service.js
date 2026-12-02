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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var BusPlatformMigrationStepService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusPlatformMigrationStepService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let BusPlatformMigrationStepService = BusPlatformMigrationStepService_1 = class BusPlatformMigrationStepService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusPlatformMigrationStepService_1.name);
    }
    async report(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews023_platformMigrationStep }, data).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return !!response?.ok;
        }
        catch (error) {
            this.logger.error(`Falha ao reportar step de migracao ao ews023 -> ${JSON.stringify(error)}`);
            return false;
        }
    }
};
exports.BusPlatformMigrationStepService = BusPlatformMigrationStepService;
exports.BusPlatformMigrationStepService = BusPlatformMigrationStepService = BusPlatformMigrationStepService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws023Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusPlatformMigrationStepService);
//# sourceMappingURL=platform-migration-step.service.js.map