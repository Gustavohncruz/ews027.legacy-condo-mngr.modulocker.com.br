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
var Bus023TargetVersionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bus023TargetVersionService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
let Bus023TargetVersionService = Bus023TargetVersionService_1 = class Bus023TargetVersionService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(Bus023TargetVersionService_1.name);
        this.carregadoEm = 0;
    }
    async getTargetVersions(request = {}) {
        if (this.entries && Date.now() - this.carregadoEm < Bus023TargetVersionService_1.ttlMs)
            return this.entries;
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews023_targetVersion }, request).pipe((0, rxjs_1.timeout)(15000)), { defaultValue: undefined });
            if (response?.code !== message_bus_response_interface_1.MessageBusResponseCode.Ok) {
                this.logger.warn(`Versao alvo indisponivel: ${response?.message}`);
                return this.entries;
            }
            const payload = response.payload;
            const items = payload?.items ?? [];
            if (!items.length)
                return this.entries;
            this.entries = items;
            this.carregadoEm = Date.now();
            return this.entries;
        }
        catch (error) {
            this.logger.error(`Falha ao consultar a versao alvo -> ${JSON.stringify(error)}`);
            return this.entries;
        }
    }
};
exports.Bus023TargetVersionService = Bus023TargetVersionService;
Bus023TargetVersionService.ttlMs = 5 * 60 * 1000;
exports.Bus023TargetVersionService = Bus023TargetVersionService = Bus023TargetVersionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws023Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], Bus023TargetVersionService);
//# sourceMappingURL=bus-target-version.service.js.map