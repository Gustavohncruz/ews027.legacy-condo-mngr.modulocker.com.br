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
var BusAppBffDeviceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAppBffDeviceService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
const message_bus_response_interface_1 = require("../message-bus-response.interface");
const app_bff_const_1 = require("./app-bff.const");
let BusAppBffDeviceService = BusAppBffDeviceService_1 = class BusAppBffDeviceService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusAppBffDeviceService_1.name);
    }
    async emptyBoxes(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews008_appBffEmptyBoxes, request, 'ler as caixas livres');
    }
    async ask(cmd, request, oQue) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, request).pipe((0, rxjs_1.timeout)(app_bff_const_1.APP_BFF_READ_TIMEOUT_MS)), { defaultValue: undefined });
        }
        catch (error) {
            const message = `Falha ao ${oQue} na plataforma nova`;
            this.logger.error(`${message} -> ${JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
};
exports.BusAppBffDeviceService = BusAppBffDeviceService;
exports.BusAppBffDeviceService = BusAppBffDeviceService = BusAppBffDeviceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws008Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusAppBffDeviceService);
//# sourceMappingURL=bus-app-bff-device.service.js.map