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
var BusServiceSettingsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusServiceSettingsService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
const message_bus_response_interface_1 = require("../message-bus-response.interface");
let BusServiceSettingsService = BusServiceSettingsService_1 = class BusServiceSettingsService {
    constructor(ews003) {
        this.logger = new common_1.Logger(BusServiceSettingsService_1.name);
        this.clients = { ews003 };
    }
    list() {
        return Object.keys(this.clients);
    }
    async get(serviceId) {
        return this.call(serviceId, message_bus_services_1.MessageBusServicesName.serviceSettingsGet, {});
    }
    async put(serviceId, request) {
        return this.call(serviceId, message_bus_services_1.MessageBusServicesName.serviceSettingsPut, request);
    }
    async call(serviceId, cmd, payload) {
        const client = this.clients[serviceId];
        if (!client) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.NotFound,
                message: `Serviço ${serviceId} não expõe parâmetros`,
            };
        }
        try {
            const result = await (0, rxjs_1.firstValueFrom)(client.send({ cmd }, payload).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return {
                code: result?.code ?? message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            };
        }
        catch (error) {
            this.logger.error(`Falha em ${cmd} no ${serviceId} -> ${JSON.stringify(error)}`);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: `Falha ao falar com o ${serviceId}`,
            };
        }
    }
};
exports.BusServiceSettingsService = BusServiceSettingsService;
exports.BusServiceSettingsService = BusServiceSettingsService = BusServiceSettingsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busWppClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusServiceSettingsService);
//# sourceMappingURL=bus-service-settings.service.js.map