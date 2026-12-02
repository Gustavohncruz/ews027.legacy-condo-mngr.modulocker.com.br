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
var BusModemIotCallerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusModemIotCallerService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
let BusModemIotCallerService = BusModemIotCallerService_1 = class BusModemIotCallerService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusModemIotCallerService_1.name);
    }
    async forwardRpc(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemRpcForward, data, BusModemIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao repassar a chamada RPC ao modem');
    }
    async readStatus(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemStatusRead, data, BusModemIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao ler o status do modem');
    }
    async readDiagnostics(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemDiagnosticsRead, data, BusModemIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao ler o diagnostico do modem');
    }
    async recreatePdp(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemPdpRecreate, data, BusModemIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao rediscar o contexto de dados do modem');
    }
    async otaUpdate(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemOtaUpdate, data, BusModemIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao notificar a atualizacao do modem');
    }
    async settingsRefetch(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemSettingsRefetch, data, BusModemIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao avisar o modem das settings novas');
    }
    async identify(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemIdentify, data, BusModemIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao pedir ao modem que se identifique');
    }
    async resetPulse(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemResetPulse, data, BusModemIotCallerService_1.TIMEOUT_DEFAULT, 'Falha ao pedir ao modem o pulso de reset');
    }
    async reboot(data) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_modemReboot, data, BusModemIotCallerService_1.TIMEOUT_REBOOT, 'Falha ao reiniciar o modem');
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
exports.BusModemIotCallerService = BusModemIotCallerService;
BusModemIotCallerService.TIMEOUT_DEFAULT = 40000;
BusModemIotCallerService.TIMEOUT_REBOOT = 20000;
exports.BusModemIotCallerService = BusModemIotCallerService = BusModemIotCallerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws033Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusModemIotCallerService);
//# sourceMappingURL=modem-iot-caller.service.js.map