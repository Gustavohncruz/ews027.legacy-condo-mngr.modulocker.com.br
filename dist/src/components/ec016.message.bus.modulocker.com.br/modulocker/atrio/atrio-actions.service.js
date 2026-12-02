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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAtrioActionService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
const EXEC_DEFAULT_TIMEOUT_MS = 30000;
const EXEC_BUS_MARGIN_MS = 15000;
let BusAtrioActionService = class BusAtrioActionService {
    constructor(client) {
        this.client = client;
    }
    async updateApk(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.atrioUpdateApk }, data).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao notificar atualização do apk -> ` + JSON.stringify(data));
            throw new Error(`Falha ao notificar atualização do apk`);
        }
    }
    async execShell(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.atrioExecShell }, data).pipe((0, rxjs_1.timeout)((data.timeoutMs ?? EXEC_DEFAULT_TIMEOUT_MS) + EXEC_BUS_MARGIN_MS)), { defaultValue: undefined });
            return response ?? { ok: false, message: 'Sem resposta do ews005' };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            common_1.Logger.error(`Falha ao executar shell em ${data?.serialNumber} -> ${message}`, '', 'BusAtrioActionService');
            return { ok: false, message };
        }
    }
    async execSql(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.atrioExecSql }, data).pipe((0, rxjs_1.timeout)((data.timeoutMs ?? EXEC_DEFAULT_TIMEOUT_MS) + EXEC_BUS_MARGIN_MS)), { defaultValue: undefined });
            return response ?? { ok: false, message: 'Sem resposta do ews005' };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            common_1.Logger.error(`Falha ao executar SQL em ${data?.serialNumber} -> ${message}`, '', 'BusAtrioActionService');
            return { ok: false, message };
        }
    }
};
exports.BusAtrioActionService = BusAtrioActionService;
exports.BusAtrioActionService = BusAtrioActionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusAtrioActionService);
//# sourceMappingURL=atrio-actions.service.js.map