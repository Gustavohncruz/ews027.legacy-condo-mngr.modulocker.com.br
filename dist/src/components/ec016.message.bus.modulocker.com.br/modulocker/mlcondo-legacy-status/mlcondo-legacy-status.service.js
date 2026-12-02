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
var MlCondoLegacyStatusService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MlCondoLegacyStatusService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let MlCondoLegacyStatusService = MlCondoLegacyStatusService_1 = class MlCondoLegacyStatusService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(MlCondoLegacyStatusService_1.name);
    }
    async getMlCondoLegacyStatus(serialNumber) {
        try {
            this.logger.debug(`Buscando status do equipamento: ${serialNumber}`);
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ML_LEGACY_STATUS }, serialNumber).pipe((0, rxjs_1.timeout)(120000)));
            return response;
        }
        catch (error) {
            this.logger.error(`Erro ao buscar status do equipamento ${serialNumber}: ${error.message}`);
            throw new Error(`Falha ao buscar status do equipamento: ${error.message}`);
        }
    }
    async isServiceHealthy() {
        try {
            await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: 'health_check' }, {}).pipe((0, rxjs_1.timeout)(5000)));
            return true;
        }
        catch (error) {
            this.logger.warn(`Serviço de mensagens não está saudável: ${error.message}`);
            return false;
        }
    }
};
exports.MlCondoLegacyStatusService = MlCondoLegacyStatusService;
exports.MlCondoLegacyStatusService = MlCondoLegacyStatusService = MlCondoLegacyStatusService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], MlCondoLegacyStatusService);
//# sourceMappingURL=mlcondo-legacy-status.service.js.map