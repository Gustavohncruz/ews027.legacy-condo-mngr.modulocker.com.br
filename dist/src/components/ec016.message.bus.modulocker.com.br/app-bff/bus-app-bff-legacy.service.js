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
var BusAppBffLegacyService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAppBffLegacyService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
const message_bus_response_interface_1 = require("../message-bus-response.interface");
const app_bff_const_1 = require("./app-bff.const");
let BusAppBffLegacyService = BusAppBffLegacyService_1 = class BusAppBffLegacyService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(BusAppBffLegacyService_1.name);
    }
    async readUser(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffUserRead, request, 'usuario');
    }
    async searchRecipients(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffRecipientSearch, request, 'destinatarios');
    }
    async readDeliveries(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffDeliveryRead, request, 'entregas');
    }
    async readAlerts(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffAlertRead, request, 'alertas');
    }
    async readNotification(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffNotificationRead, request, 'notificacao lida');
    }
    async readAppVersion(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffAppVersionRead, request, 'versao do app');
    }
    async saveUserVersion(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffUserVersionSave, request, 'versao do aparelho');
    }
    async readDeliveryStatus(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffDeliveryStatus, request, 'status das entregas');
    }
    async readRecipientDeliveries(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffRecipientDeliveryRead, request, 'entregas do morador');
    }
    async readSiteDeliveries(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffSiteDeliveryRead, request, 'entregas do condominio');
    }
    async renewDelivery(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffDeliveryRenew, request, 'renovacao da entrega');
    }
    async managerTicket(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appManagerTicket, request, 'credencial do sindico');
    }
    async addToMcm(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_userAddToMcm, request, 'o vinculo do morador com o modulocker');
    }
    async saveWppNotification(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffWppNotificationSave, request, 'aviso por WhatsApp');
    }
    async saveUserBlock(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffUserBlockSave, request, 'bloqueio do morador');
    }
    async checkManager(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffManagerCheck, request, 'conferencia do sindico');
    }
    async listPending(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffPendingList, request, 'autorizacoes pendentes');
    }
    async decidePending(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffPendingDecide, request, 'decisao das autorizacoes');
    }
    async readManagerPassword(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffManagerPasswordRead, request, 'senha de gestao');
    }
    async saveManagerPassword(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffManagerPasswordSave, request, 'senha de gestao');
    }
    async managerLogin(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffManagerLogin, request, 'login de gestao');
    }
    async readPendingQuantity(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffPendingQuantity, request, 'quantidade por instalacao');
    }
    async cancelDelivery(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffCancelDelivery, request, 'cancelamento de entrega');
    }
    async adminOpenBox(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffAdminOpenBox, request, 'ticket de abertura');
    }
    async adminCollect(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffAdminCollect, request, 'ticket de coleta');
    }
    async adminAddItem(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffAdminAddItem, request, 'ticket de adicao');
    }
    async adminBoxResolve(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffAdminBoxResolve, request, 'ticket de resolucao');
    }
    async grantAppPermission(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffAppPermissionGrant, request, 'permissao de app');
    }
    async revokeAppPermission(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffAppPermissionRevoke, request, 'retirada da permissao de app');
    }
    async removeUserFromMcm(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffUserRemoveFromMcm, request, 'remocao do vinculo com o modulocker');
    }
    async resolveDelivery(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffResolveDelivery, request, 'resolucao de porta');
    }
    async readEmptyBoxes(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appBffEmptyBoxes, request, 'caixas livres');
    }
    async ask(cmd, payload, what) {
        try {
            return await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd }, payload).pipe((0, rxjs_1.timeout)(app_bff_const_1.APP_BFF_READ_TIMEOUT_MS)));
        }
        catch (error) {
            const errorMsg = `Falha ao ler ${what} no legado`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message: errorMsg };
        }
    }
    async managerAccess(request) {
        return this.ask(message_bus_services_1.MessageBusServicesName.ews027_appManagerAccess, request, 'acesso de gestao');
    }
};
exports.BusAppBffLegacyService = BusAppBffLegacyService;
exports.BusAppBffLegacyService = BusAppBffLegacyService = BusAppBffLegacyService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusAppBffLegacyService);
//# sourceMappingURL=bus-app-bff-legacy.service.js.map