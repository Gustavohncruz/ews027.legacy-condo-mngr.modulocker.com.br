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
exports.MlCondoLegacyDevicesService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let MlCondoLegacyDevicesService = class MlCondoLegacyDevicesService {
    constructor(client) {
        this.client = client;
    }
    async getDevices(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ML_LEGACY_DEVICES }, data).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Erro ao buscar status do equipamento`);
            throw new Error(`Falha ao buscar status do equipamento: ${error.message}`);
        }
    }
    async getDevicesPage(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ML_LEGACY_DEVICES_PAGE }, data).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Erro ao buscar a página de equipamentos`);
            throw new Error(`Falha ao buscar a página de equipamentos: ${error.message}`);
        }
    }
    async getDeviceDetails(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ML_LEGACY_DETAILS }, data).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Erro ao buscar status do equipamento`);
            throw new Error(`Falha ao buscar status do equipamento: ${error.message}`);
        }
    }
    async getDetailsFromDevices(devices) {
        let info = new Map();
        const infoDevices = await this.getDeviceDetails({
            devices: devices,
            limit: devices.length,
            offset: 0
        });
        infoDevices.forEach((device) => {
            info.set(device.mlSerialNumber, device);
        });
        return info;
    }
    async findDeviceById(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ML_LEGACY_DEVICE_BY_ID }, data).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Erro ao buscar dispositivo por ID`);
            throw new Error(`Falha ao buscar dispositivo por ID: ${error.message}`);
        }
    }
};
exports.MlCondoLegacyDevicesService = MlCondoLegacyDevicesService;
exports.MlCondoLegacyDevicesService = MlCondoLegacyDevicesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], MlCondoLegacyDevicesService);
//# sourceMappingURL=mlcondo-legacy-devices.service.js.map