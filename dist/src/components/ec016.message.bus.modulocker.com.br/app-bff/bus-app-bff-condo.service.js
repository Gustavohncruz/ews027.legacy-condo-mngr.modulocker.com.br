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
var BusAppBffCondoService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAppBffCondoService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
const message_bus_response_interface_1 = require("../message-bus-response.interface");
const app_bff_const_1 = require("./app-bff.const");
let BusAppBffCondoService = BusAppBffCondoService_1 = class BusAppBffCondoService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusAppBffCondoService_1.name);
    }
    async readUser(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffUserRead, request, 'usuario');
    }
    async searchRecipients(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffRecipientSearch, request, 'destinatarios');
    }
    async saveUserVersion(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffUserVersionSave, request, 'versao do aparelho');
    }
    async saveWppNotification(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffWppNotificationSave, request, 'aviso por WhatsApp');
    }
    async saveUserBlock(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffUserBlockSave, request, 'bloqueio do morador');
    }
    async checkManager(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffManagerCheck, request, 'conferencia do sindico');
    }
    async listPending(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffPendingList, request, 'autorizacoes pendentes');
    }
    async agentByPhone(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffAgentByPhone, request, 'gestor por telefone');
    }
    async managerDevices(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffManagerDevices, request, 'aparelhos dos sindicos');
    }
    async adminOpenBoxTicket(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffAdminOpenBoxTicket, request, 'ticket de abertura');
    }
    async decidePending(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffPendingDecide, request, 'decisao das autorizacoes');
    }
    async removeUserFromCondo(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffUserRemoveFromCondo, request, 'remocao do morador do condominio');
    }
    async managerCredential(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews034_appBffManagerCredential, request, 'credencial do sindico');
    }
    async ask(cmd, payload, what) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, payload).pipe((0, rxjs_1.timeout)(app_bff_const_1.APP_BFF_READ_TIMEOUT_MS)));
        }
        catch (error) {
            const errorMsg = `Falha ao ler ${what} na plataforma nova`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message: errorMsg };
        }
    }
};
exports.BusAppBffCondoService = BusAppBffCondoService;
exports.BusAppBffCondoService = BusAppBffCondoService = BusAppBffCondoService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws034Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusAppBffCondoService);
//# sourceMappingURL=bus-app-bff-condo.service.js.map