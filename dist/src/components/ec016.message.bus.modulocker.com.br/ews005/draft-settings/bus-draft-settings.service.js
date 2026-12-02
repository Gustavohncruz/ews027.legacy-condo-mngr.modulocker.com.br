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
var BusDraftSettingsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusDraftSettingsService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let BusDraftSettingsService = BusDraftSettingsService_1 = class BusDraftSettingsService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusDraftSettingsService_1.name);
    }
    async read(serialNumber) {
        try {
            const payload = { serialNumber };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.readFromLegacy }, payload).pipe((0, rxjs_1.timeout)(30000)), { defaultValue: undefined });
            if (response?.status !== 200) {
                this.logger.warn(`Modulocker ${serialNumber} não devolveu configuração -> ${response?.message ?? 'sem resposta'}`);
                return undefined;
            }
            return { serialNumber, settings: response.data };
        }
        catch (error) {
            const errorMsg = `Falha ao ler as configurações do Modulocker ${serialNumber}`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async readMany(serialNumbers) {
        const read = [];
        const pending = [];
        for (const serialNumber of serialNumbers) {
            const settings = await this.read(serialNumber);
            if (settings)
                read.push(settings);
            else
                pending.push(serialNumber);
        }
        return { read, pending };
    }
};
exports.BusDraftSettingsService = BusDraftSettingsService;
exports.BusDraftSettingsService = BusDraftSettingsService = BusDraftSettingsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusDraftSettingsService);
//# sourceMappingURL=bus-draft-settings.service.js.map