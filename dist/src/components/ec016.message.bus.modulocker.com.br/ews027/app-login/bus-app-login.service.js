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
var BusDelphiAppLoginService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusDelphiAppLoginService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let BusDelphiAppLoginService = BusDelphiAppLoginService_1 = class BusDelphiAppLoginService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusDelphiAppLoginService_1.name);
    }
    async login(request) {
        return this.send(message_bus_services_1.MessageBusServicesName.ews027_appLogin, request, 'Falha ao autenticar o app no ews027');
    }
    async renewGuid(idUsuario) {
        const request = { idUsuario };
        return this.send(message_bus_services_1.MessageBusServicesName.ews027_appRenewGuid, request, 'Falha ao renovar a chave de dados no ews027');
    }
    async send(cmd, payload, errorMsg) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, payload)
                .pipe((0, rxjs_1.timeout)(BusDelphiAppLoginService_1.timeoutMs)));
        }
        catch (error) {
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.BusDelphiAppLoginService = BusDelphiAppLoginService;
BusDelphiAppLoginService.timeoutMs = 15_000;
exports.BusDelphiAppLoginService = BusDelphiAppLoginService = BusDelphiAppLoginService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusDelphiAppLoginService);
//# sourceMappingURL=bus-app-login.service.js.map