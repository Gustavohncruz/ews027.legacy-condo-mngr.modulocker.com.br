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
var Bus034AppLoginService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bus034AppLoginService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let Bus034AppLoginService = Bus034AppLoginService_1 = class Bus034AppLoginService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(Bus034AppLoginService_1.name);
    }
    async login(request) {
        return this.send(message_bus_services_1.MessageBusServicesName.ews034_appLogin, request, 'Falha ao autenticar o morador no ews034');
    }
    async ensureGuid(request) {
        return this.send(message_bus_services_1.MessageBusServicesName.ews034_appEnsureGuid, request, 'Falha ao emitir a chave de dados do morador no ews034');
    }
    async renewGuid(request) {
        return this.send(message_bus_services_1.MessageBusServicesName.ews034_appRenewGuid, request, 'Falha ao renovar a chave de dados do morador no ews034');
    }
    async send(cmd, payload, errorMsg) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, payload)
                .pipe((0, rxjs_1.timeout)(Bus034AppLoginService_1.timeoutMs)));
        }
        catch (error) {
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.Bus034AppLoginService = Bus034AppLoginService;
Bus034AppLoginService.timeoutMs = 15_000;
exports.Bus034AppLoginService = Bus034AppLoginService = Bus034AppLoginService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws034Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], Bus034AppLoginService);
//# sourceMappingURL=bus-app-login.service.js.map