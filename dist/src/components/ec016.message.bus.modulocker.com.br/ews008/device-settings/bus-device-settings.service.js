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
var BusDeviceSettingsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusDeviceSettingsService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
let BusDeviceSettingsService = BusDeviceSettingsService_1 = class BusDeviceSettingsService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusDeviceSettingsService_1.name);
    }
    async findByCode(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceSettingsFindByCode }, request).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar Draft Settings';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async setUsed(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceSettingsSetUsed }, request).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao marcar Device Settings como usado';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async findBySerial(serialNumber) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceFindBySerial }, { serialNumber }).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar device por serialNumber';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async getDeviceByAuth(authToken) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceGetByAuth }, { authToken }).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
        }
        catch (error) {
            const errorMsg = 'Falha ao obter o device pelo token';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async activate(serialNumber) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceActivate }, { serialNumber }).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao obter os insumos de ativação do device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async getActivationSecret(serialNumber) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceActivationSecretGet }, { serialNumber }).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao obter os insumos de ativação do device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async resolveEnrollToken(token) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_resolveEnrollToken }, { token }).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response ?? { valid: false, reason: 'bus_unavailable' };
        }
        catch (error) {
            this.logger.error(`Falha ao resolver enroll token -> ${JSON.stringify(error)}`);
            return { valid: false, reason: 'bus_error' };
        }
    }
    async readModules(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceReadModules }, request).pipe((0, rxjs_1.timeout)(15000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ler device modules';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async updateSettings(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceSettingsUpdate }, request).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar as settings do device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async writeModules(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceWriteModules }, request).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar device modules';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.BusDeviceSettingsService = BusDeviceSettingsService;
exports.BusDeviceSettingsService = BusDeviceSettingsService = BusDeviceSettingsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws008Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusDeviceSettingsService);
//# sourceMappingURL=bus-device-settings.service.js.map