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
var BusMlswIotCallerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusMlswIotCallerService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
let BusMlswIotCallerService = BusMlswIotCallerService_1 = class BusMlswIotCallerService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusMlswIotCallerService_1.name);
    }
    async readStatus(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswStatusRead, data, BusMlswIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao ler o status do MLSW');
    }
    async resetApp(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswResetApp, data, BusMlswIotCallerService_1.TIMEOUT_RESET, 'Falha ao reiniciar o app do MLSW');
    }
    async resetAndroid(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswResetAndroid, data, BusMlswIotCallerService_1.TIMEOUT_RESET, 'Falha ao reiniciar o android do MLSW');
    }
    async readSettings(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswSettingsRead, data, BusMlswIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao ler as settings do MLSW');
    }
    async writeSettings(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswSettingsWrite, data, BusMlswIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao gravar as settings do MLSW');
    }
    async execShell(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswShellExec, data, BusMlswIotCallerService_1.TIMEOUT_SHELL, 'Falha ao executar comando de shell no MLSW');
    }
    async execSql(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswSqlExec, data, BusMlswIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao executar SQL no MLSW');
    }
    async argusControl(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswArgusControl, data, BusMlswIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao ligar/desligar o painel remoto do MLSW');
    }
    async writeModules(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswModulesWrite, data, BusMlswIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao gravar a grade de boxes do MLSW');
    }
    async notifyOtaUpdate(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswOtaUpdate, data, BusMlswIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao notificar a atualizacao do MLSW');
    }
    async argusInput(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_mlswArgusInput, data, BusMlswIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao injetar toque no MLSW');
    }
    async readPresence(serialNumbers) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews033_mlswPresenceRead }, { serialNumbers }).pipe((0, rxjs_1.timeout)(BusMlswIotCallerService_1.TIMEOUT_PRESENCE)), { defaultValue: undefined });
            return response?.payload ?? {};
        }
        catch (error) {
            this.logger.error(`Falha ao ler a presença do MLSW -> ${JSON.stringify(error)}`);
            return {};
        }
    }
    async call(cmd, data, timeoutMs, errorMsg) {
        try {
            const result = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, data).pipe((0, rxjs_1.timeout)(timeoutMs)), { defaultValue: undefined });
            return {
                code: result?.code ?? message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            };
        }
        catch (error) {
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: errorMsg,
            };
        }
    }
};
exports.BusMlswIotCallerService = BusMlswIotCallerService;
BusMlswIotCallerService.TIMEOUT_DEFAULT = 40000;
BusMlswIotCallerService.TIMEOUT_SHELL = 70000;
BusMlswIotCallerService.TIMEOUT_RESET = 20000;
BusMlswIotCallerService.TIMEOUT_PRESENCE = 5000;
exports.BusMlswIotCallerService = BusMlswIotCallerService = BusMlswIotCallerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws033Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusMlswIotCallerService);
//# sourceMappingURL=mlsw-iot-caller.service.js.map