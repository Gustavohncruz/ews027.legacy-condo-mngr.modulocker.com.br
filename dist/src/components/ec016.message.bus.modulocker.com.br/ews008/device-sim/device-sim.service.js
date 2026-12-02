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
var BusDeviceSimService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusDeviceSimService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
let BusDeviceSimService = BusDeviceSimService_1 = class BusDeviceSimService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusDeviceSimService_1.name);
    }
    async list() {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceSimList }, {}).pipe((0, rxjs_1.timeout)(30000)), { defaultValue: undefined });
            return response?.devices ?? [];
        }
        catch (error) {
            const errorMsg = 'Falha ao listar os devices com chip';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async enrich(request) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews008_deviceSimEnrich }, request).pipe((0, rxjs_1.timeout)(30000)), { defaultValue: undefined });
            return response?.updated ?? 0;
        }
        catch (error) {
            const errorMsg = 'Falha ao gravar a identidade dos chips';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.BusDeviceSimService = BusDeviceSimService;
exports.BusDeviceSimService = BusDeviceSimService = BusDeviceSimService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws008Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusDeviceSimService);
//# sourceMappingURL=device-sim.service.js.map