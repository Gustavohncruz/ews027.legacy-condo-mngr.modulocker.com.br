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
var BusIotCallerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusIotCallerService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
let BusIotCallerService = BusIotCallerService_1 = class BusIotCallerService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusIotCallerService_1.name);
    }
    async writeDeviceSettings(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews033_writeDeviceSettings }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar settings no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async writeCondoUnits(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews033_writeUnits }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar settings no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async updateBoxesAttribute(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews033_updateBoxesAttribute }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar boxes attribute no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async updateCondoUnits(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews033_updateUnits }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar settings no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async condoFullResync(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews033_condoFullResync }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao zerar o cadastro do condominio no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async readLocalSettings(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews033_readLocalSettings }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao ler as local-settings do device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.BusIotCallerService = BusIotCallerService;
exports.BusIotCallerService = BusIotCallerService = BusIotCallerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws033Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusIotCallerService);
//# sourceMappingURL=iot-caller.service.js.map