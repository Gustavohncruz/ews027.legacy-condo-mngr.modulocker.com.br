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
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyModulockerListenerService = void 0;
const queues_1 = require("../../constants/queues");
const nestjs_rabbitmq_1 = require("@golevelup/nestjs-rabbitmq");
const common_1 = require("@nestjs/common");
const modulocker_service_1 = require("../../services/delphi/modulocker/modulocker.service");
let LegacyModulockerListenerService = class LegacyModulockerListenerService {
    constructor(legacyModulocker) {
        this.legacyModulocker = legacyModulocker;
    }
    async handleGetSetting(payload) {
        try {
            return await this.legacyModulocker.findBySerialNumber(payload.serialNumber);
        }
        catch (err) {
            const errorMessage = err instanceof Error ? err.message : JSON.stringify(err);
            common_1.Logger.error(`Get Modulocker Error -> ${errorMessage}`);
        }
    }
    async handleGetModulockers(payload) {
        try {
            return await this.legacyModulocker.listBySerialNumbers(payload);
        }
        catch (err) {
            common_1.Logger.debug('Error -> ' + JSON.stringify(err, undefined, 2), 'handleGetModulockers');
        }
    }
};
exports.LegacyModulockerListenerService = LegacyModulockerListenerService;
__decorate([
    (0, nestjs_rabbitmq_1.RabbitRPC)({
        exchange: queues_1.QueueNames.legacyModulockerGetSettingExchange,
        routingKey: queues_1.QueueNames.legacyModulockerGetSettingRoutingKey,
        queue: queues_1.QueueNames.legacyModulockerGetSettingRoutingKey,
        allowNonJsonMessages: false,
        connection: 'broker-services',
        queueOptions: queues_1.rpcQueueSetting,
        createQueueIfNotExists: true
    }),
    __param(0, (0, nestjs_rabbitmq_1.RabbitPayload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LegacyModulockerListenerService.prototype, "handleGetSetting", null);
__decorate([
    (0, nestjs_rabbitmq_1.RabbitRPC)({
        exchange: queues_1.QueueNames.legacyModulockerExchange,
        routingKey: queues_1.QueueNames.listLegacyModulockerRoutingKey,
        queue: queues_1.QueueNames.listLegacyModulockerQueue,
        allowNonJsonMessages: false,
        connection: 'broker-services',
        queueOptions: queues_1.rpcQueueSetting,
        createQueueIfNotExists: true
    }),
    __param(0, (0, nestjs_rabbitmq_1.RabbitPayload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LegacyModulockerListenerService.prototype, "handleGetModulockers", null);
exports.LegacyModulockerListenerService = LegacyModulockerListenerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [modulocker_service_1.ModulockerService])
], LegacyModulockerListenerService);
//# sourceMappingURL=legacy-modulocker.listener.js.map