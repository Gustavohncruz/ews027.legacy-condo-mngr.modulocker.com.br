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
var Bus034InstalledParkService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bus034InstalledParkService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
let Bus034InstalledParkService = Bus034InstalledParkService_1 = class Bus034InstalledParkService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(Bus034InstalledParkService_1.name);
        this.carregadoEm = 0;
    }
    async getInstalledSerials() {
        await this.carrega();
        return this.serials;
    }
    async getInstalledModulockers() {
        await this.carrega();
        return this.modulockers;
    }
    async getInactiveSerials() {
        await this.carrega();
        return this.inactiveSerials;
    }
    async carrega() {
        if (this.serials && Date.now() - this.carregadoEm < Bus034InstalledParkService_1.ttlMs)
            return;
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews034_modulockerInstalled }, {}).pipe((0, rxjs_1.timeout)(30000)));
            if (!message_bus_response_interface_1.AcceptableCodes.includes(response?.code))
                throw new Error(response?.message ?? 'resposta sem código de sucesso');
            const payload = response.payload;
            if (!Array.isArray(payload?.serials) || payload.serials.length === 0)
                throw new Error('lista de instalados vazia');
            this.serials = new Set(payload.serials);
            this.modulockers = Array.isArray(payload.modulockers)
                ? new Map(payload.modulockers.map((modulocker) => [modulocker.serialNumber, modulocker]))
                : undefined;
            this.inactiveSerials = Array.isArray(payload.inactiveSerials)
                ? new Set(payload.inactiveSerials)
                : undefined;
            this.carregadoEm = Date.now();
        }
        catch (error) {
            this.logger.warn(`Falha ao carregar o parque instalado do ews034: ${error?.message}` +
                `${this.serials ? ' — mantendo o último conjunto conhecido' : ''}`);
        }
    }
};
exports.Bus034InstalledParkService = Bus034InstalledParkService;
Bus034InstalledParkService.ttlMs = 5 * 60_000;
exports.Bus034InstalledParkService = Bus034InstalledParkService = Bus034InstalledParkService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws034Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], Bus034InstalledParkService);
//# sourceMappingURL=bus-installed-park.service.js.map