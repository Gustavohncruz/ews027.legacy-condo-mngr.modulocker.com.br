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
exports.BusVsOwer = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../message-bus-services");
const rxjs_1 = require("rxjs");
let BusVsOwer = class BusVsOwer {
    constructor(client) {
        this.client = client;
    }
    async create(info) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.createVolstationOwnerAccount }, info).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao criar conta VoltStation -> ` + JSON.stringify(info));
            throw new Error(`Falha ao criar conta VoltStation`);
        }
    }
    async update(info) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.updateVolstationOwnerAccount }, info).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao atualizar conta VoltStation -> ` + JSON.stringify(info));
            throw new Error(`Falha ao atualizar conta VoltStation`);
        }
    }
    async list(filter) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.findVolstationOwnerAccount }, { filter }).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao listar contas VoltStation -> ` + JSON.stringify(filter));
            throw new Error(`Falha ao listar contas VoltStation`);
        }
    }
};
exports.BusVsOwer = BusVsOwer;
exports.BusVsOwer = BusVsOwer = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busUserClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusVsOwer);
//# sourceMappingURL=vsowner.service.js.map