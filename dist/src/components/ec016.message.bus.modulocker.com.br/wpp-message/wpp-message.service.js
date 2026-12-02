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
exports.BusWppMessageService = void 0;
const common_1 = require("@nestjs/common");
const message_bus_services_1 = require("../message-bus-services");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
let BusWppMessageService = class BusWppMessageService {
    constructor(client) {
        this.client = client;
    }
    async sendText(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppMessageText }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendCondoAdminInvite(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppCondoAdminInvite }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendSSReservationReceipt(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppSSReservation }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendSSOpenDoor(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppSSOpenDoor }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendSSCollected(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppSSCollected }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendDeliveryAvailable(data) {
        const res = await this.sendDeliveryAvailableWithId(data);
        return res.success;
    }
    async sendDeliveryAvailableWithId(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppDeliveryAvailable }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendPswRecovery(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppPswRecovery }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendDevTechnicianQrcode(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppDevTechnicianQrcode }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao enviar QR code do técnico';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendDeliveryPickupExtended(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppDeliveryPickupExtended }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao enviar QR code de retirada com extensão de prazo';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async getWppMessageDetailsBatch(messageIds) {
        if (!messageIds || messageIds.length === 0)
            return [];
        try {
            const payload = { messageIds };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppMessageDetailBatch }, payload).pipe((0, rxjs_1.timeout)(15000)));
            return response?.items ?? [];
        }
        catch (error) {
            common_1.Logger.error(`Erro ao consultar detalhes de mensagens em lote -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            return [];
        }
    }
    async getDevTechnicianQrcodeStatusBatch(messageIds) {
        if (!messageIds || messageIds.length === 0)
            return [];
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppMessageStatusBatch }, { messageIds }).pipe((0, rxjs_1.timeout)(15000)));
            return response?.items ?? [];
        }
        catch (error) {
            common_1.Logger.error(`Erro ao consultar status em lote -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            return [];
        }
    }
    async sendCondoDeliveryCanceled(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppDeliveryCanceled }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendCondoDeliveryCollected(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppDeliveryCollected }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendAdminDeliveryCollected(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppAdminDeliveryCollected }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
    async sendAdminDeliveryCanceled(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.wppAdminDeliveryCanceled }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
};
exports.BusWppMessageService = BusWppMessageService;
exports.BusWppMessageService = BusWppMessageService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busWppClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusWppMessageService);
//# sourceMappingURL=wpp-message.service.js.map