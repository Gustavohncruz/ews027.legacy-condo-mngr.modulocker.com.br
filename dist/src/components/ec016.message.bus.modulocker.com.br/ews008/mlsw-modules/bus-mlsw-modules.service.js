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
var BusMlswModulesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusMlswModulesService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let BusMlswModulesService = BusMlswModulesService_1 = class BusMlswModulesService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusMlswModulesService_1.name);
    }
    async readModules(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_mlswModulesRead }, data).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response ?? null;
        }
        catch (error) {
            let errorMsg = 'Falha ao ler a configuração de módulos do MLSW';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async reportModules(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_mlswModulesReport }, data).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao reportar a configuração de módulos do MLSW';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.BusMlswModulesService = BusMlswModulesService;
exports.BusMlswModulesService = BusMlswModulesService = BusMlswModulesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws008Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusMlswModulesService);
//# sourceMappingURL=bus-mlsw-modules.service.js.map