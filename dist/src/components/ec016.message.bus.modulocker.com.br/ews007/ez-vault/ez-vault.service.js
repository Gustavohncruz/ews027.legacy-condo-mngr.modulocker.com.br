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
exports.BusEzVaultService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
let BusEzVaultService = class BusEzVaultService {
    constructor(client) {
        this.client = client;
    }
    async createOpenBoxTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateOpenBoxesTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de abertura de caixa';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createMaintenanceTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateMaintenanceTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de manutenção';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createAdminEmergencyOpenTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateAdminEmergencyOpenTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de abertura de emergência do admin';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createAdminOpenBoxTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateAdminOpenBoxTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de abertura de caixa do admin';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createAdminCollectTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateAdminCollectTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de coleta do admin';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createAdminAppendTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateAdminAppendTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de append do admin';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createAdminBoxResolveTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateAdminBoxResolveTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de resolução de caixa do admin';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createCollectTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateCollectTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de coleta';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createCorreiosProfileTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateCorreiosProfileTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de perfil dos Correios';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createAlarmCommandTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateAlarmCommandTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de comando do alarme';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createPickupExtendedTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreatePickupExtendedTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket de retirada com extensão de prazo';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
    async createLegacyPickupExtendedTicket(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ezVaultCreateLegacyPickupExtendedTicket }, data).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar ticket legado de retirada com extensão de prazo';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
};
exports.BusEzVaultService = BusEzVaultService;
exports.BusEzVaultService = BusEzVaultService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws007Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusEzVaultService);
//# sourceMappingURL=ez-vault.service.js.map