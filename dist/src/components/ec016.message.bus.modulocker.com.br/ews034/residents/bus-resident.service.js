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
var Bus034ResidentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bus034ResidentService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
let Bus034ResidentService = Bus034ResidentService_1 = class Bus034ResidentService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(Bus034ResidentService_1.name);
    }
    async createReseident(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_residentCreate }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar residente';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async updateReseident(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_residentUpdate }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar residente';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async getResident(id, serialNumber) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_residentGet }, { id, serialNumber }).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar residente';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async accountByPhone(request) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_residentAccountByPhone }, request).pipe((0, rxjs_1.timeout)(5000)));
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar a conta do telefone';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.Bus034ResidentService = Bus034ResidentService;
exports.Bus034ResidentService = Bus034ResidentService = Bus034ResidentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws034Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], Bus034ResidentService);
//# sourceMappingURL=bus-resident.service.js.map