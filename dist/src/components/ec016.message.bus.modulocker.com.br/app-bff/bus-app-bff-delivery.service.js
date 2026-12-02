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
var BusAppBffDeliveryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAppBffDeliveryService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
const message_bus_response_interface_1 = require("../message-bus-response.interface");
const app_bff_const_1 = require("./app-bff.const");
let BusAppBffDeliveryService = BusAppBffDeliveryService_1 = class BusAppBffDeliveryService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusAppBffDeliveryService_1.name);
    }
    async readDeliveries(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffDeliveryRead, request, 'ler entregas na plataforma nova');
    }
    async readDeliveryStatus(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffDeliveryStatus, request, 'ler o status das entregas na plataforma nova');
    }
    async countDeliveries(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffDeliveryCount, request, 'contar as entregas na plataforma nova');
    }
    async countRecipientDeliveries(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffRecipientDeliveryCount, request, 'contar as entregas dos destinatarios na plataforma nova');
    }
    async readCondoDeliveries(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffCondoDeliveryRead, request, 'ler as entregas do condominio na plataforma nova');
    }
    async collectTicket(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffCollectTicket, request, 'emitir o ticket de coleta');
    }
    async appendTicket(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffAppendTicket, request, 'emitir o ticket de adicao de item');
    }
    async boxResolveTicket(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffBoxResolveTicket, request, 'emitir o ticket de resolucao');
    }
    async renewDelivery(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffDeliveryRenew, request, 'renovar a entrega');
    }
    async cancelDelivery(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffDeliveryCancel, request, 'cancelar a entrega');
    }
    async occupiedBoxes(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews006_appBffOccupiedBoxes, request, 'ler as caixas ocupadas');
    }
    async ask(cmd, request, oQue) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, request).pipe((0, rxjs_1.timeout)(app_bff_const_1.APP_BFF_READ_TIMEOUT_MS)));
        }
        catch (error) {
            const errorMsg = `Falha ao ${oQue}`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message: errorMsg };
        }
    }
};
exports.BusAppBffDeliveryService = BusAppBffDeliveryService;
exports.BusAppBffDeliveryService = BusAppBffDeliveryService = BusAppBffDeliveryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws006Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusAppBffDeliveryService);
//# sourceMappingURL=bus-app-bff-delivery.service.js.map