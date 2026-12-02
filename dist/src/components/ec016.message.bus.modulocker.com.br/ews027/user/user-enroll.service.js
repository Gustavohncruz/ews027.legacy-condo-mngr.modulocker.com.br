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
exports.BusDelphiUserEnrollService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
const ENROLL_BUS_TIMEOUT = 15000;
let BusDelphiUserEnrollService = class BusDelphiUserEnrollService {
    constructor(client) {
        this.client = client;
    }
    async enroll(data) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_userEnroll }, data).pipe((0, rxjs_1.timeout)(ENROLL_BUS_TIMEOUT)), { defaultValue: undefined });
        }
        catch (error) {
            const errorMsg = 'Falha ao criar o enrollment no legado';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message: errorMsg };
        }
    }
    async enrollUpdate(data) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_userEnrollUpdate }, data).pipe((0, rxjs_1.timeout)(ENROLL_BUS_TIMEOUT)), { defaultValue: undefined });
        }
        catch (error) {
            const errorMsg = 'Falha ao atualizar o enrollment no legado';
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message: errorMsg };
        }
    }
    async findEnrollByPhone(data) {
        const response = await this.request(message_bus_services_1.MessageBusServicesName.ews027_userEnrollFindByPhone, data, 'Falha ao consultar enrollment por telefone no legado');
        return response.payload;
    }
    async getEnrollKinds(data) {
        const response = await this.request(message_bus_services_1.MessageBusServicesName.ews027_userEnrollKinds, data, 'Falha ao consultar os tipos de unidade no legado');
        return response.payload;
    }
    async request(cmd, data, errorMsg) {
        let response;
        try {
            response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, data).pipe((0, rxjs_1.timeout)(ENROLL_BUS_TIMEOUT)), { defaultValue: undefined });
        }
        catch (error) {
            common_1.Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
        if (!response || !message_bus_response_interface_1.AcceptableCodes.includes(response.code)) {
            common_1.Logger.error(`${errorMsg} -> code=${response?.code} message=${response?.message}`);
            throw new Error(errorMsg);
        }
        return response;
    }
};
exports.BusDelphiUserEnrollService = BusDelphiUserEnrollService;
exports.BusDelphiUserEnrollService = BusDelphiUserEnrollService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusDelphiUserEnrollService);
//# sourceMappingURL=user-enroll.service.js.map