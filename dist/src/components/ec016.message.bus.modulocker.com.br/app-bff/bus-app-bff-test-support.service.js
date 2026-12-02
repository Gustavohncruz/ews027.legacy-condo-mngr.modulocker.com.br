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
var BusAppBffTestSupportService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAppBffTestSupportService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
const message_bus_response_interface_1 = require("../message-bus-response.interface");
const app_bff_const_1 = require("./app-bff.const");
let BusAppBffTestSupportService = BusAppBffTestSupportService_1 = class BusAppBffTestSupportService {
    constructor(client034, client027, client006) {
        this.client034 = client034;
        this.client027 = client027;
        this.client006 = client006;
        this.logger = new common_1.Logger(BusAppBffTestSupportService_1.name);
    }
    activationCode034(request) {
        return this.ask(this.client034, message_bus_services_1.MessageBusServicesName.ews034_devActivationCode, request, 'ler o codigo de SMS no ews034');
    }
    condo034(request) {
        return this.ask(this.client034, message_bus_services_1.MessageBusServicesName.ews034_devCondo, request, 'ler o condominio no ews034');
    }
    makeManager034(request) {
        return this.ask(this.client034, message_bus_services_1.MessageBusServicesName.ews034_devMakeManager, request, 'tornar gestor no ews034');
    }
    deliveryRecipient034(request) {
        return this.ask(this.client034, message_bus_services_1.MessageBusServicesName.ews034_devDeliveryRecipient, request, 'ler o destinatario no ews034');
    }
    recipientCreate034(request) {
        return this.ask(this.client034, message_bus_services_1.MessageBusServicesName.ews034_devRecipientCreate, request, 'cadastrar o morador sem app no ews034');
    }
    recipientCreate027(request) {
        return this.ask(this.client027, message_bus_services_1.MessageBusServicesName.ews027_devRecipientCreate, request, 'cadastrar o morador sem app no ews027');
    }
    deliveryCreate006(request) {
        return this.ask(this.client006, message_bus_services_1.MessageBusServicesName.ews006_devDeliveryCreate, request, 'criar a entrega no ews006');
    }
    deliveryPickup006(request) {
        return this.ask(this.client006, message_bus_services_1.MessageBusServicesName.ews006_devDeliveryPickup, request, 'retirar a entrega no ews006');
    }
    activationCode027(request) {
        return this.ask(this.client027, message_bus_services_1.MessageBusServicesName.ews027_devActivationCode, request, 'ler o codigo de SMS no ews027');
    }
    modulocker027(request) {
        return this.ask(this.client027, message_bus_services_1.MessageBusServicesName.ews027_devModulocker, request, 'ler o modulocker no ews027');
    }
    makeManager027(request) {
        return this.ask(this.client027, message_bus_services_1.MessageBusServicesName.ews027_devMakeManager, request, 'tornar gestor no ews027');
    }
    deliveryCreate027(request) {
        return this.ask(this.client027, message_bus_services_1.MessageBusServicesName.ews027_devDeliveryCreate, request, 'criar a transacao no ews027');
    }
    deliveryPickup027(request) {
        return this.ask(this.client027, message_bus_services_1.MessageBusServicesName.ews027_devDeliveryPickup, request, 'retirar a transacao no ews027');
    }
    async ask(client, cmd, request, oQue) {
        try {
            return await (0, rxjs_1.firstValueFrom)(client.send({ cmd }, request).pipe((0, rxjs_1.timeout)(app_bff_const_1.APP_BFF_READ_TIMEOUT_MS)));
        }
        catch (error) {
            const errorMsg = `Falha ao ${oQue}`;
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message: errorMsg };
        }
    }
};
exports.BusAppBffTestSupportService = BusAppBffTestSupportService;
exports.BusAppBffTestSupportService = BusAppBffTestSupportService = BusAppBffTestSupportService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws034Client)),
    __param(1, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __param(2, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws006Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy,
        microservices_1.ClientProxy,
        microservices_1.ClientProxy])
], BusAppBffTestSupportService);
//# sourceMappingURL=bus-app-bff-test-support.service.js.map