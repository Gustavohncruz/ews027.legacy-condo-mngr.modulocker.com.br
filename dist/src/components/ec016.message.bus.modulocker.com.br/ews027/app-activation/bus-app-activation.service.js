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
var BusDelphiAppActivationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusDelphiAppActivationService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let BusDelphiAppActivationService = BusDelphiAppActivationService_1 = class BusDelphiAppActivationService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusDelphiAppActivationService_1.name);
    }
    async start(request) {
        return this.send(message_bus_services_1.MessageBusServicesName.ews027_appActivationStart, request, 'Falha ao iniciar a ativacao do app no ews027');
    }
    async check(request) {
        return this.send(message_bus_services_1.MessageBusServicesName.ews027_appActivationCheck, request, 'Falha ao conferir o codigo de ativacao no ews027');
    }
    async resend(request) {
        return this.send(message_bus_services_1.MessageBusServicesName.ews027_appActivationResend, request, 'Falha ao reenviar o codigo de ativacao no ews027');
    }
    async send(cmd, payload, errorMsg) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, payload)
                .pipe((0, rxjs_1.timeout)(BusDelphiAppActivationService_1.timeoutMs)));
        }
        catch (error) {
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.BusDelphiAppActivationService = BusDelphiAppActivationService;
BusDelphiAppActivationService.timeoutMs = 20_000;
exports.BusDelphiAppActivationService = BusDelphiAppActivationService = BusDelphiAppActivationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusDelphiAppActivationService);
//# sourceMappingURL=bus-app-activation.service.js.map