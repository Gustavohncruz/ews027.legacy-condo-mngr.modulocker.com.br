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
var BusLegacyImportService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusLegacyImportService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
let BusLegacyImportService = BusLegacyImportService_1 = class BusLegacyImportService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusLegacyImportService_1.name);
    }
    async listCondos(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_legacyImportCondoList }, request).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            const errorMsg = 'Falha ao listar os condomínios do legado';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async getCondoSnapshot(uuidInstall) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_legacyImportCondoSnapshot }, { uuidInstall }).pipe((0, rxjs_1.timeout)(120000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            const errorMsg = 'Falha ao obter o snapshot do condomínio legado';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async getDeliveries(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_legacyImportDeliveries }, request).pipe((0, rxjs_1.timeout)(60000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            const errorMsg = 'Falha ao obter as encomendas do condomínio legado';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async setAppOnly(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_legacyImportSetAppOnly }, request).pipe((0, rxjs_1.timeout)(30000)), { defaultValue: undefined });
            return response;
        }
        catch (error) {
            const errorMsg = 'Falha ao marcar o condomínio legado como apenas aplicativo';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
};
exports.BusLegacyImportService = BusLegacyImportService;
exports.BusLegacyImportService = BusLegacyImportService = BusLegacyImportService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusLegacyImportService);
//# sourceMappingURL=bus-legacy-import.service.js.map