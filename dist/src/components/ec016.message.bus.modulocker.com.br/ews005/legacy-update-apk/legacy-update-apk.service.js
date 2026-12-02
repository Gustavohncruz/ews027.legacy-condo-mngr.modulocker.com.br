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
var BusLegacyUpdateApkService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusLegacyUpdateApkService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
let BusLegacyUpdateApkService = BusLegacyUpdateApkService_1 = class BusLegacyUpdateApkService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusLegacyUpdateApkService_1.name);
    }
    async updateApk(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ML_LEGACY_UPDATE_APK }, data).pipe((0, rxjs_1.timeout)(130000)), { defaultValue: undefined });
            return response ?? { ok: false, message: 'Sem resposta do ews005' };
        }
        catch (error) {
            const errorMsg = `Falha ao notificar a atualizacao do apk legado: ${error?.message ?? error}`;
            this.logger.error(`${data?.serialNumber}: ${errorMsg}`);
            return { ok: false, message: errorMsg };
        }
    }
};
exports.BusLegacyUpdateApkService = BusLegacyUpdateApkService;
exports.BusLegacyUpdateApkService = BusLegacyUpdateApkService = BusLegacyUpdateApkService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusLegacyUpdateApkService);
//# sourceMappingURL=legacy-update-apk.service.js.map