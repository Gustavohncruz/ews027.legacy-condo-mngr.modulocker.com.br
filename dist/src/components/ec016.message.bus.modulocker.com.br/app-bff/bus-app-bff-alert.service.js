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
var BusAppBffAlertService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAppBffAlertService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
const message_bus_response_interface_1 = require("../message-bus-response.interface");
const app_bff_const_1 = require("./app-bff.const");
let BusAppBffAlertService = BusAppBffAlertService_1 = class BusAppBffAlertService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusAppBffAlertService_1.name);
    }
    async readAlerts(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews003_appBffAlertRead, request, 'Falha ao ler alertas na plataforma nova');
    }
    async readNotification(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews003_appBffNotificationRead, request, 'Falha ao marcar a notificacao como lida na plataforma nova');
    }
    async ask(cmd, request, errorMsg) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client
                .send({ cmd }, request)
                .pipe((0, rxjs_1.timeout)(app_bff_const_1.APP_BFF_READ_TIMEOUT_MS)));
        }
        catch (error) {
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message: errorMsg };
        }
    }
};
exports.BusAppBffAlertService = BusAppBffAlertService;
exports.BusAppBffAlertService = BusAppBffAlertService = BusAppBffAlertService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busWppClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusAppBffAlertService);
//# sourceMappingURL=bus-app-bff-alert.service.js.map