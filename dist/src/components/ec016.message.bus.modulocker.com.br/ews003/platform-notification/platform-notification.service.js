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
var BusPlatformNotificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusPlatformNotificationService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
let BusPlatformNotificationService = BusPlatformNotificationService_1 = class BusPlatformNotificationService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusPlatformNotificationService_1.name);
    }
    async request(payload) {
        const errorMsg = 'Falha ao pedir a notificação da plataforma';
        try {
            const result = await (0, rxjs_1.firstValueFrom)(this.client
                .send({ cmd: message_bus_services_1.MessageBusServicesName.ews003_platformNotificationRequest }, payload)
                .pipe((0, rxjs_1.timeout)(30000)), { defaultValue: undefined });
            return {
                code: result?.code ?? message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            };
        }
        catch (error) {
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message: errorMsg };
        }
    }
};
exports.BusPlatformNotificationService = BusPlatformNotificationService;
exports.BusPlatformNotificationService = BusPlatformNotificationService = BusPlatformNotificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busWppClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusPlatformNotificationService);
//# sourceMappingURL=platform-notification.service.js.map