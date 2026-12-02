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
exports.BusTestSupportController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const test_support_code_store_1 = require("../../services/test-support/test-support-code.store");
const test_support_recipient_service_1 = require("../../services/test-support/test-support-recipient.service");
const test_support_service_1 = require("../../services/test-support/test-support.service");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
let BusTestSupportController = class BusTestSupportController {
    constructor(service, codes, recipients) {
        this.service = service;
        this.codes = codes;
        this.recipients = recipients;
    }
    activationCode(request) {
        return this.answer('Codigo de SMS', async () => {
            const code = await this.codes.read(request?.phone);
            if (!code)
                throw new test_support_service_1.TestSupportNotFoundError('Nenhum codigo emitido para o telefone');
            return code;
        });
    }
    modulocker(request) {
        return this.answer('Modulocker', () => this.service.modulocker(request));
    }
    makeManager(request) {
        return this.answer('Gestor', () => this.service.makeManager(request));
    }
    createDelivery(request) {
        return this.answer('Transacao de teste', () => this.service.createDelivery(request));
    }
    pickupDelivery(request) {
        return this.answer('Retirada de teste', () => this.service.pickupDelivery(request));
    }
    recipientCreate(request) {
        return this.answer('Morador sem app', () => this.recipients.create(request));
    }
    async answer(oQue, run) {
        try {
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Ok, message: oQue, payload: await run() };
        }
        catch (error) {
            return {
                code: error instanceof test_support_service_1.TestSupportNotFoundError ? message_bus_response_interface_1.MessageBusResponseCode.NotFound
                    : error instanceof test_support_service_1.TestSupportBadRequestError ? message_bus_response_interface_1.MessageBusResponseCode.BadRequest
                        : message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : `Falha: ${oQue}`,
            };
        }
    }
};
exports.BusTestSupportController = BusTestSupportController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_devActivationCode }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTestSupportController.prototype, "activationCode", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_devModulocker }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTestSupportController.prototype, "modulocker", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_devMakeManager }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTestSupportController.prototype, "makeManager", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_devDeliveryCreate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTestSupportController.prototype, "createDelivery", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_devDeliveryPickup }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTestSupportController.prototype, "pickupDelivery", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_devRecipientCreate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTestSupportController.prototype, "recipientCreate", null);
exports.BusTestSupportController = BusTestSupportController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [test_support_service_1.TestSupportService,
        test_support_code_store_1.TestSupportCodeStore,
        test_support_recipient_service_1.TestSupportRecipientService])
], BusTestSupportController);
//# sourceMappingURL=test-support.controller.js.map