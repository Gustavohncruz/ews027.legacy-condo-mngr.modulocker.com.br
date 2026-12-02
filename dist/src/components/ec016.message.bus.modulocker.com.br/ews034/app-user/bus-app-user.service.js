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
var Bus034AppUserService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bus034AppUserService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let Bus034AppUserService = Bus034AppUserService_1 = class Bus034AppUserService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(Bus034AppUserService_1.name);
    }
    async read(request) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client
                .send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_appUserRead }, request)
                .pipe((0, rxjs_1.timeout)(Bus034AppUserService_1.readTimeoutMs)));
        }
        catch (error) {
            const errorMsg = 'Falha ao ler o morador no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async addToCondo(request) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client
                .send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_appUserAddToCondo }, request)
                .pipe((0, rxjs_1.timeout)(Bus034AppUserService_1.timeoutMs)));
        }
        catch (error) {
            const errorMsg = 'Falha ao vincular o morador ao condominio no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async save(request) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client
                .send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_appUserSave }, request)
                .pipe((0, rxjs_1.timeout)(Bus034AppUserService_1.timeoutMs)));
        }
        catch (error) {
            const errorMsg = 'Falha ao gravar o cadastro do morador no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async changePhone(request) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client
                .send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_appUserPhoneChange }, request)
                .pipe((0, rxjs_1.timeout)(Bus034AppUserService_1.timeoutMs)));
        }
        catch (error) {
            const errorMsg = 'Falha ao trocar o telefone do morador no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.Bus034AppUserService = Bus034AppUserService;
Bus034AppUserService.timeoutMs = 40_000;
Bus034AppUserService.readTimeoutMs = 15_000;
exports.Bus034AppUserService = Bus034AppUserService = Bus034AppUserService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws034Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], Bus034AppUserService);
//# sourceMappingURL=bus-app-user.service.js.map