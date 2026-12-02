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
var BusResidentOutboxService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusResidentOutboxService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../../message-bus-services");
const message_bus_response_interface_1 = require("../../message-bus-response.interface");
let BusResidentOutboxService = BusResidentOutboxService_1 = class BusResidentOutboxService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusResidentOutboxService_1.name);
    }
    async listFailed(request) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_residentOutboxFailedList, request, 'Falha ao listar os envios de destinatário com falha');
    }
    async retrigger(request) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_residentOutboxRetrigger, request, 'Falha ao religar os envios de destinatário');
    }
    async cancel(request) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_residentOutboxCancel, request, 'Falha ao cancelar os envios de destinatário');
    }
    async timeline(request) {
        return this.call(message_bus_services_1.MessageBusServicesName.ews033_residentOutboxTimeline, request, 'Falha ao consultar a linha do tempo do envio de destinatário');
    }
    async call(cmd, payload, errorMsg) {
        const response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Error,
            message: '',
        };
        try {
            const result = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, payload).pipe((0, rxjs_1.timeout)(30000)), { defaultValue: undefined });
            response.code = result?.code ?? message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;
            return response;
        }
        catch (error) {
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = errorMsg;
            return response;
        }
    }
};
exports.BusResidentOutboxService = BusResidentOutboxService;
exports.BusResidentOutboxService = BusResidentOutboxService = BusResidentOutboxService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws033Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusResidentOutboxService);
//# sourceMappingURL=resident-outbox.service.js.map