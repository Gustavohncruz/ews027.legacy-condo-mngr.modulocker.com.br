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
exports.BusCondoService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
let BusCondoService = class BusCondoService {
    constructor(client) {
        this.client = client;
    }
    async createCondo(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_condoCreate }, data).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar condomínio';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
    async deleteCondo(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_condoDelete }, data).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao deletar o condomínio';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
    async updateCondo(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_condoUpdate }, data).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar o condomínio';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
    async importCondo(uuidInstall) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_condoImport }, uuidInstall).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao importar o condomínio';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
};
exports.BusCondoService = BusCondoService;
exports.BusCondoService = BusCondoService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusCondoService);
//# sourceMappingURL=condo.service.js.map