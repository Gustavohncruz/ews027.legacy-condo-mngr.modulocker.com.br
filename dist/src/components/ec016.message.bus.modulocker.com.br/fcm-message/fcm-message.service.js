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
var BusFcmMessageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusFcmMessageService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
let BusFcmMessageService = BusFcmMessageService_1 = class BusFcmMessageService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusFcmMessageService_1.name);
    }
    async sendNewCredential(data) {
        return this.dispatch(message_bus_services_1.MessageBusServicesName.fcmNewCredential, data);
    }
    async sendPostOffice(data) {
        return this.dispatch(message_bus_services_1.MessageBusServicesName.fcmPostOffice, data);
    }
    async sendUnlockApp(data) {
        return this.dispatch(message_bus_services_1.MessageBusServicesName.fcmUnlockApp, data);
    }
    async sendNotificationAlert(data) {
        return this.dispatch(message_bus_services_1.MessageBusServicesName.fcmNotificationAlert, data);
    }
    async sendAdmAuthorization(data) {
        return this.dispatch(message_bus_services_1.MessageBusServicesName.fcmAdmAuthorization, data);
    }
    async sendCancelDelivery(data) {
        return this.dispatch(message_bus_services_1.MessageBusServicesName.fcmCancelDelivery, data);
    }
    async getStatusBatch(messageIds) {
        if (!messageIds || messageIds.length === 0)
            return [];
        try {
            const payload = { messageIds };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.fcmStatusBatch }, payload).pipe((0, rxjs_1.timeout)(15000)));
            return response?.items ?? [];
        }
        catch (error) {
            this.logger.error(`Erro ao consultar status FCM em lote -> ${JSON.stringify(error)}`);
            return [];
        }
    }
    async getDetailsBatch(messageIds) {
        if (!messageIds || messageIds.length === 0)
            return [];
        try {
            const payload = { messageIds };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.fcmDetailBatch }, payload).pipe((0, rxjs_1.timeout)(15000)));
            return response?.items ?? [];
        }
        catch (error) {
            this.logger.error(`Erro ao consultar detalhes FCM em lote -> ${JSON.stringify(error)}`);
            return [];
        }
    }
    async dispatch(cmd, data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            const errorMsg = `Erro ao enviar FCM (${cmd})`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { success: false, error: errorMsg };
        }
    }
};
exports.BusFcmMessageService = BusFcmMessageService;
exports.BusFcmMessageService = BusFcmMessageService = BusFcmMessageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busWppClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusFcmMessageService);
//# sourceMappingURL=fcm-message.service.js.map