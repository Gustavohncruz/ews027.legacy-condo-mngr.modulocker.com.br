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
var BusAppBffController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAppBffController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const app_bff_user_service_1 = require("../../services/delphi/app-bff/app-bff-user.service");
const app_bff_delivery_service_1 = require("../../services/delphi/app-bff/app-bff-delivery.service");
const app_bff_delivery_status_service_1 = require("../../services/delphi/app-bff/app-bff-delivery-status.service");
const app_bff_site_delivery_service_1 = require("../../services/delphi/app-bff/app-bff-site-delivery.service");
const app_bff_delivery_renew_service_1 = require("../../services/delphi/app-bff/app-bff-delivery-renew.service");
const app_bff_admin_ticket_service_1 = require("../../services/delphi/app-bff/app-bff-admin-ticket.service");
const app_bff_empty_boxes_service_1 = require("../../services/delphi/app-bff/app-bff-empty-boxes.service");
const app_bff_door_resolve_service_1 = require("../../services/delphi/app-bff/app-bff-door-resolve.service");
const app_bff_app_permission_service_1 = require("../../services/delphi/app-bff/app-bff-app-permission.service");
const app_bff_user_remove_service_1 = require("../../services/delphi/app-bff/app-bff-user-remove.service");
const app_bff_delivery_cancel_service_1 = require("../../services/delphi/app-bff/app-bff-delivery-cancel.service");
const app_bff_manager_ticket_service_1 = require("../../services/delphi/app-bff/app-bff-manager-ticket.service");
const app_bff_manager_access_service_1 = require("../../services/delphi/app-bff/app-bff-manager-access.service");
const app_bff_alert_service_1 = require("../../services/delphi/app-bff/app-bff-alert.service");
const app_bff_notification_service_1 = require("../../services/delphi/app-bff/app-bff-notification.service");
const app_bff_app_version_service_1 = require("../../services/delphi/app-bff/app-bff-app-version.service");
const app_bff_recipient_service_1 = require("../../services/delphi/app-bff/app-bff-recipient.service");
const app_bff_qrcode_service_1 = require("../../services/delphi/app-bff/app-bff-qrcode.service");
const app_bff_activation_service_1 = require("../../services/delphi/app-bff/app-bff-activation.service");
const app_bff_login_service_1 = require("../../services/delphi/app-bff/app-bff-login.service");
const app_bff_user_save_service_1 = require("../../services/delphi/app-bff/app-bff-user-save.service");
const app_bff_user_phone_service_1 = require("../../services/delphi/app-bff/app-bff-user-phone.service");
const app_bff_complement_service_1 = require("../../services/delphi/app-bff/app-bff-complement.service");
const app_bff_wpp_notification_service_1 = require("../../services/delphi/app-bff/app-bff-wpp-notification.service");
const app_bff_user_block_service_1 = require("../../services/delphi/app-bff/app-bff-user-block.service");
const app_bff_pending_service_1 = require("../../services/delphi/app-bff/app-bff-pending.service");
const app_bff_pending_quantity_service_1 = require("../../services/delphi/app-bff/app-bff-pending-quantity.service");
const app_bff_manager_password_service_1 = require("../../services/delphi/app-bff/app-bff-manager-password.service");
const app_bff_read_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface");
class AppBffErrorText {
    static of(error) {
        if (error instanceof Error)
            return error.stack ?? error.message;
        return JSON.stringify(error);
    }
}
let BusAppBffController = BusAppBffController_1 = class BusAppBffController {
    constructor(appBffUserService, appBffDeliveryService, appBffDeliveryStatusService, appBffSiteDeliveryService, appBffDeliveryRenewService, appBffDeliveryCancelService, appBffAdminTicketService, appBffEmptyBoxesService, appBffDoorResolveService, appBffAppPermissionService, appBffUserRemoveService, appBffManagerTicketService, appBffManagerAccessService, appBffAlertService, appBffRecipientService, appBffQrCodeService, appBffActivationService, appBffLoginService, appBffUserSaveService, appBffUserPhoneService, appBffComplementService, appBffNotificationService, appBffAppVersionService, appBffWppNotificationService, appBffUserBlockService, appBffPendingService, appBffPendingQuantityService, appBffManagerPasswordService) {
        this.appBffUserService = appBffUserService;
        this.appBffDeliveryService = appBffDeliveryService;
        this.appBffDeliveryStatusService = appBffDeliveryStatusService;
        this.appBffSiteDeliveryService = appBffSiteDeliveryService;
        this.appBffDeliveryRenewService = appBffDeliveryRenewService;
        this.appBffDeliveryCancelService = appBffDeliveryCancelService;
        this.appBffAdminTicketService = appBffAdminTicketService;
        this.appBffEmptyBoxesService = appBffEmptyBoxesService;
        this.appBffDoorResolveService = appBffDoorResolveService;
        this.appBffAppPermissionService = appBffAppPermissionService;
        this.appBffUserRemoveService = appBffUserRemoveService;
        this.appBffManagerTicketService = appBffManagerTicketService;
        this.appBffManagerAccessService = appBffManagerAccessService;
        this.appBffAlertService = appBffAlertService;
        this.appBffRecipientService = appBffRecipientService;
        this.appBffQrCodeService = appBffQrCodeService;
        this.appBffActivationService = appBffActivationService;
        this.appBffLoginService = appBffLoginService;
        this.appBffUserSaveService = appBffUserSaveService;
        this.appBffUserPhoneService = appBffUserPhoneService;
        this.appBffComplementService = appBffComplementService;
        this.appBffNotificationService = appBffNotificationService;
        this.appBffAppVersionService = appBffAppVersionService;
        this.appBffWppNotificationService = appBffWppNotificationService;
        this.appBffUserBlockService = appBffUserBlockService;
        this.appBffPendingService = appBffPendingService;
        this.appBffPendingQuantityService = appBffPendingQuantityService;
        this.appBffManagerPasswordService = appBffManagerPasswordService;
        this.logger = new common_1.Logger(BusAppBffController_1.name);
    }
    async handleUserRead(request) {
        try {
            const user = await this.appBffUserService.readUser(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: user ? 'Usuario encontrado' : 'Usuario nao encontrado no legado',
                payload: user,
            };
        }
        catch (error) {
            const message = 'Falha ao ler o usuario do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleDeliveryRead(request) {
        try {
            const deliveries = await this.appBffDeliveryService.readDeliveries(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${deliveries.length} entrega(s) em aberto`,
                payload: deliveries,
            };
        }
        catch (error) {
            const message = 'Falha ao ler as entregas do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleDeliveryStatus(request) {
        try {
            const status = await this.appBffDeliveryStatusService.readStatus(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${status.length} entrega(s) consultada(s)`,
                payload: status,
            };
        }
        catch (error) {
            if (error instanceof app_bff_delivery_status_service_1.DeliveryStatusEmptyRequestError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = 'Falha ao consultar o status das entregas';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleRecipientDeliveryRead(request) {
        return this.siteDeliveries(request, 'do morador');
    }
    async handleSiteDeliveryRead(request) {
        return this.siteDeliveries({ ...request, userId: undefined }, 'do condominio');
    }
    async siteDeliveries(request, what) {
        try {
            const deliveries = await this.appBffSiteDeliveryService.readDeliveries(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${deliveries.length} entrega(s) ${what}`,
                payload: deliveries,
            };
        }
        catch (error) {
            const message = `Falha ao ler as entregas ${what}`;
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleAppPermissionGrant(request) {
        return this.appPermission(() => this.appBffAppPermissionService.grant(request), 'conceder a permissao de app');
    }
    async handleAppPermissionRevoke(request) {
        return this.appPermission(() => this.appBffAppPermissionService.revoke(request), 'retirar a permissao de app');
    }
    async handleUserRemoveFromMcm(request) {
        try {
            const resultado = await this.appBffUserRemoveService.remove(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'vinculo removido',
                payload: resultado,
            };
        }
        catch (error) {
            if (error instanceof app_bff_user_remove_service_1.UserRemoveRequestError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = 'Falha ao remover o vinculo com o modulocker';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async appPermission(executar, oQue) {
        try {
            const resultado = await executar();
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `permissao de app atualizada`,
                payload: resultado,
            };
        }
        catch (error) {
            if (error instanceof app_bff_app_permission_service_1.AppPermissionInstallError
                || error instanceof app_bff_app_permission_service_1.AppPermissionPhoneError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            if (error instanceof app_bff_app_permission_service_1.AppPermissionInactiveError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.Conflict, message: error.message };
            const message = `Falha ao ${oQue}`;
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleResolveDelivery(request) {
        try {
            await this.appBffDoorResolveService.resolve(request);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Ok, message: 'porta resolvida' };
        }
        catch (error) {
            if (error instanceof app_bff_door_resolve_service_1.DoorResolveNotAllowedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            if (error instanceof app_bff_door_resolve_service_1.DoorNotResolvedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = 'Falha ao resolver a porta';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleEmptyBoxes(request) {
        try {
            const caixas = await this.appBffEmptyBoxesService.read(String(request?.siteId ?? ''));
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${caixas.length} caixa(s) livre(s)`,
                payload: caixas,
            };
        }
        catch (error) {
            const message = 'Falha ao ler as caixas livres';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleAdminOpenBox(request) {
        return this.ticket(() => this.appBffAdminTicketService.openMenu(Number(request?.idMcm), Number(request?.idUsuario)), 'abertura');
    }
    async handleAdminCollect(request) {
        return this.ticket(() => this.appBffAdminTicketService.collect(Number(request?.idTransacao), Number(request?.idUsuario), Number(request?.tag)), 'coleta');
    }
    async handleAdminAddItem(request) {
        return this.ticket(() => this.appBffAdminTicketService.addItem(Number(request?.idTransacao), Number(request?.idUsuario), Number(request?.tag)), 'adicao de item');
    }
    async handleAdminBoxResolve(request) {
        return this.ticket(() => this.appBffAdminTicketService.boxResolve(Number(request?.idTransacao), Number(request?.idUsuario), Number(request?.tag)), 'resolucao de porta');
    }
    async ticket(emitir, oQue) {
        try {
            const emitido = await emitir();
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `ticket de ${oQue} emitido`,
                payload: emitido,
            };
        }
        catch (error) {
            if (error instanceof app_bff_admin_ticket_service_1.AdminTicketDeniedError || error instanceof app_bff_admin_ticket_service_1.AdminTicketMcmError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            if (error instanceof app_bff_admin_ticket_service_1.AdminTicketBoxError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = `Falha ao emitir o ticket de ${oQue}`;
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleCancelDelivery(request) {
        try {
            await this.appBffDeliveryCancelService.cancel(request);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Ok, message: 'Entrega cancelada' };
        }
        catch (error) {
            if (error instanceof app_bff_delivery_cancel_service_1.CancelNotAllowedError || error instanceof app_bff_delivery_cancel_service_1.BoxNotReleasedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = 'Falha ao cancelar a entrega';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleDeliveryRenew(request) {
        try {
            const result = await this.appBffDeliveryRenewService.renew(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Renovacao pedida',
                payload: result,
            };
        }
        catch (error) {
            if (error instanceof app_bff_delivery_renew_service_1.DeliveryNotFoundError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            if (error instanceof app_bff_delivery_renew_service_1.DeliveryNotRenewableError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = 'Falha ao renovar a entrega';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleManagerTicket(request) {
        try {
            const result = await this.appBffManagerTicketService.issue(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Credencial de sindico emitida',
                payload: result,
            };
        }
        catch (error) {
            if (error instanceof app_bff_manager_ticket_service_1.ManagerTicketDeniedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            if (error instanceof app_bff_manager_ticket_service_1.ManagerTicketMcmError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = 'Falha ao emitir a credencial do sindico';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleManagerAccess(request) {
        try {
            const rows = await this.appBffManagerAccessService.read(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: rows.length
                    ? 'Acesso de gestao lido'
                    : 'Usuario sem acesso de gestao',
                payload: rows,
            };
        }
        catch (error) {
            const message = 'Falha ao ler o acesso de gestao';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleAlertRead(request) {
        try {
            const alerts = await this.appBffAlertService.readAlerts(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${alerts.length} alerta(s) nao lido(s)`,
                payload: alerts,
            };
        }
        catch (error) {
            const message = 'Falha ao ler os alertas do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleNotificationRead(request) {
        try {
            const marked = await this.appBffNotificationService.acknowledge(request);
            return marked
                ? { code: message_bus_response_interface_1.MessageBusResponseCode.Ok, message: 'Notificacao marcada' }
                : { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: 'Notificacao nao localizada' };
        }
        catch (error) {
            const message = 'Falha ao marcar a notificacao como recebida';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleAppVersionRead(request) {
        try {
            const version = await this.appBffAppVersionService.readAppVersion(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `Versao ${version.buildNumber || '(vazia)'}`,
                payload: version,
            };
        }
        catch (error) {
            const message = 'Falha ao ler a versao publicada do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleUserVersionSave(request) {
        try {
            await this.appBffAppVersionService.saveUserVersion(request);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Ok, message: 'Versao do aparelho gravada' };
        }
        catch (error) {
            const message = 'Falha ao gravar a versao do aparelho';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleRecipientSearch(request) {
        try {
            const result = await this.appBffRecipientService.search(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${result.total} destinatario(s)`,
                payload: result,
            };
        }
        catch (error) {
            const message = 'Falha ao buscar destinatarios do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleQrCodeResolve(request) {
        try {
            const resolved = this.appBffQrCodeService.resolve(request?.ticket);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `QRCode do modulocker ${resolved.idMcm}`,
                payload: resolved,
            };
        }
        catch (error) {
            if (error instanceof app_bff_qrcode_service_1.QrCodeNotMineError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            const message = 'Falha ao resolver o QRCode de cadastro';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleUserAddToMcm(request) {
        try {
            const result = await this.appBffActivationService.addToMcm(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: result.alreadyLinked ? 'Morador ja estava no modulocker' : 'Morador vinculado ao modulocker',
                payload: result,
            };
        }
        catch (error) {
            const message = 'Falha ao vincular o morador ao modulocker';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleActivationStart(request) {
        try {
            const result = await this.appBffActivationService.start(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Created,
                message: 'Codigo de ativacao enfileirado',
                payload: result,
            };
        }
        catch (error) {
            const message = 'Falha ao iniciar a ativacao do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleActivationResend(request) {
        try {
            const result = await this.appBffActivationService.resend(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Created,
                message: 'Codigo de ativacao reenviado',
                payload: result,
            };
        }
        catch (error) {
            if (error instanceof app_bff_activation_service_1.ActivationNotFoundError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            if (error instanceof app_bff_activation_service_1.ActivationBlockedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.Conflict, message: error.message };
            if (error instanceof app_bff_activation_service_1.ActivationNotManagerError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.Forbidden, message: error.message };
            const message = 'Falha ao reenviar o codigo de ativacao';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleActivationCheck(request) {
        try {
            const idUsuario = await this.appBffActivationService.check(request?.tokenHash);
            const user = await this.appBffUserService.readUser({
                lookup: app_bff_read_interface_1.AppBffUserLookup.Id,
                value: String(idUsuario),
            });
            if (!user)
                return {
                    code: message_bus_response_interface_1.MessageBusResponseCode.NotFound,
                    message: 'Usuario do codigo nao encontrado',
                };
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Codigo conferido',
                payload: { user },
            };
        }
        catch (error) {
            if (error instanceof app_bff_activation_service_1.ActivationExpiredError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.RequestTimeout, message: error.message };
            if (error instanceof app_bff_activation_service_1.ActivationNotFoundError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            const message = 'Falha ao conferir o codigo de ativacao';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleLogin(request) {
        try {
            const result = await this.appBffLoginService.login(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Credencial aceita',
                payload: result,
            };
        }
        catch (error) {
            if (error instanceof app_bff_login_service_1.AppLoginDeniedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            const message = 'Falha ao autenticar o app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleRenewGuid(request) {
        try {
            const result = await this.appBffLoginService.renewGuid(request?.idUsuario);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Chave de dados renovada',
                payload: result,
            };
        }
        catch (error) {
            if (error instanceof app_bff_login_service_1.AppLoginDeniedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            const message = 'Falha ao renovar a chave de dados';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleUserSave(request) {
        try {
            const result = await this.appBffUserSaveService.save(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Morador gravado',
                payload: result,
            };
        }
        catch (error) {
            if (error instanceof app_bff_user_save_service_1.AppUserSaveRefusedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = 'Falha ao gravar o morador do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleUserPhoneChange(request) {
        try {
            const result = await this.appBffUserPhoneService.changePhone(request);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Telefone do morador trocado',
                payload: result,
            };
        }
        catch (error) {
            if (error instanceof app_bff_user_phone_service_1.AppUserPhoneRefusedError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            if (error instanceof app_bff_user_phone_service_1.AppUserPhoneUnknownError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: error.message };
            const message = 'Falha ao trocar o telefone do morador';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleComplementStandard(request) {
        try {
            const result = await this.appBffComplementService.readStandard(request?.idMcm);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${result.kinds.length} tipo(s) de complemento`,
                payload: result,
            };
        }
        catch (error) {
            if (error instanceof app_bff_complement_service_1.ComplementStandardEmptyError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NoContent, message: error.message };
            const message = 'Falha ao ler os complementos de endereco';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleWppNotificationSave(request) {
        try {
            const gravado = await this.appBffWppNotificationService.save(Number(request.userId), request.notify);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: gravado
                    ? 'aviso por WhatsApp gravado'
                    : 'morador nao existe no legado',
                payload: { saved: gravado },
            };
        }
        catch (error) {
            const message = 'Falha ao gravar o aviso por WhatsApp';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleUserBlockSave(request) {
        try {
            const gravado = await this.appBffUserBlockService.save(Number(request.userId), request.blocked, request.decidedBy, request.adminVerified === true);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: gravado ? 'bloqueio gravado' : 'morador nao existe no legado',
                payload: { saved: gravado },
            };
        }
        catch (error) {
            if (error instanceof app_bff_user_block_service_1.UserBlockAdminError)
                return { code: message_bus_response_interface_1.MessageBusResponseCode.BadRequest, message: error.message };
            const message = 'Falha ao gravar o bloqueio do morador';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleManagerCheck(request) {
        try {
            const payload = {
                active: await this.appBffUserBlockService.isActiveManager(Number(request.userId) || 0),
            };
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Ok, message: 'sindico conferido', payload };
        }
        catch (error) {
            const message = 'Falha ao conferir o sindico';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handlePendingList(request) {
        try {
            const pendentes = await this.appBffPendingService.list(String(request.siteId ?? ''));
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${pendentes.length} autorizacao(oes) pendente(s)`,
                payload: pendentes,
            };
        }
        catch (error) {
            const message = 'Falha ao listar as autorizacoes pendentes';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handlePendingDecide(request) {
        try {
            const alcancados = await this.appBffPendingService.decide(request.items, request.approved, Number(request.decidedBy) || 0);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${alcancados} vinculo(s) alcancado(s)`,
                payload: { decided: alcancados },
            };
        }
        catch (error) {
            const message = 'Falha ao decidir as autorizacoes pendentes';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handlePendingQuantity(request) {
        try {
            const quantidades = await this.appBffPendingQuantityService.read(Number(request.userId));
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${quantidades.length} instalacao(oes)`,
                payload: quantidades,
            };
        }
        catch (error) {
            const message = 'Falha ao contar as encomendas por instalacao';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleManagerPasswordRead(request) {
        try {
            const existe = await this.appBffManagerPasswordService.has(Number(request.userId));
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: existe ? 'senha de gestao cadastrada' : 'sem senha de gestao',
                payload: { hasPassword: existe },
            };
        }
        catch (error) {
            const message = 'Falha ao ler a senha de gestao';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleManagerPasswordSave(request) {
        try {
            const gravado = await this.appBffManagerPasswordService.save(Number(request.userId), request.password ?? '');
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: gravado ? 'senha de gestao gravada' : 'morador nao existe no legado',
                payload: { saved: gravado },
            };
        }
        catch (error) {
            const message = 'Falha ao gravar a senha de gestao';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleManagerLogin(request) {
        try {
            const entrou = await this.appBffManagerPasswordService.login(Number(request.userId), request.password ?? '');
            if (!entrou) {
                return { code: message_bus_response_interface_1.MessageBusResponseCode.NotFound, message: 'credencial de gestao invalida' };
            }
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `${entrou.mcmIds.length} modulocker(s) sob gestao`,
                payload: entrou,
            };
        }
        catch (error) {
            const message = 'Falha no login de gestao';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
};
exports.BusAppBffController = BusAppBffController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffUserRead }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleUserRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffDeliveryRead }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleDeliveryRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffDeliveryStatus }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleDeliveryStatus", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffRecipientDeliveryRead }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleRecipientDeliveryRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffSiteDeliveryRead }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleSiteDeliveryRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffAppPermissionGrant }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleAppPermissionGrant", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffAppPermissionRevoke }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleAppPermissionRevoke", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffUserRemoveFromMcm }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleUserRemoveFromMcm", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffResolveDelivery }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleResolveDelivery", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffEmptyBoxes }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleEmptyBoxes", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffAdminOpenBox }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleAdminOpenBox", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffAdminCollect }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleAdminCollect", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffAdminAddItem }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleAdminAddItem", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffAdminBoxResolve }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleAdminBoxResolve", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffCancelDelivery }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleCancelDelivery", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffDeliveryRenew }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleDeliveryRenew", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appManagerTicket }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleManagerTicket", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appManagerAccess }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleManagerAccess", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffAlertRead }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleAlertRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffNotificationRead }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleNotificationRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffAppVersionRead }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleAppVersionRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffUserVersionSave }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleUserVersionSave", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffRecipientSearch }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleRecipientSearch", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appQrCodeResolve }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleQrCodeResolve", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_userAddToMcm }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleUserAddToMcm", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appActivationStart }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleActivationStart", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appActivationResend }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleActivationResend", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appActivationCheck }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleActivationCheck", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appLogin }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleLogin", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appRenewGuid }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleRenewGuid", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appUserSave }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleUserSave", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appUserPhoneChange }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleUserPhoneChange", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appComplementStandard }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleComplementStandard", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffWppNotificationSave }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleWppNotificationSave", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffUserBlockSave }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleUserBlockSave", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffManagerCheck }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleManagerCheck", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffPendingList }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handlePendingList", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffPendingDecide }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handlePendingDecide", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffPendingQuantity }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handlePendingQuantity", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffManagerPasswordRead }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleManagerPasswordRead", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffManagerPasswordSave }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleManagerPasswordSave", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_appBffManagerLogin }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusAppBffController.prototype, "handleManagerLogin", null);
exports.BusAppBffController = BusAppBffController = BusAppBffController_1 = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [app_bff_user_service_1.AppBffUserService,
        app_bff_delivery_service_1.AppBffDeliveryService,
        app_bff_delivery_status_service_1.AppBffDeliveryStatusService,
        app_bff_site_delivery_service_1.AppBffSiteDeliveryService,
        app_bff_delivery_renew_service_1.AppBffDeliveryRenewService,
        app_bff_delivery_cancel_service_1.AppBffDeliveryCancelService,
        app_bff_admin_ticket_service_1.AppBffAdminTicketService,
        app_bff_empty_boxes_service_1.AppBffEmptyBoxesService,
        app_bff_door_resolve_service_1.AppBffDoorResolveService,
        app_bff_app_permission_service_1.AppBffAppPermissionService,
        app_bff_user_remove_service_1.AppBffUserRemoveService,
        app_bff_manager_ticket_service_1.AppBffManagerTicketService,
        app_bff_manager_access_service_1.AppBffManagerAccessService,
        app_bff_alert_service_1.AppBffAlertService,
        app_bff_recipient_service_1.AppBffRecipientService,
        app_bff_qrcode_service_1.AppBffQrCodeService,
        app_bff_activation_service_1.AppBffActivationService,
        app_bff_login_service_1.AppBffLoginService,
        app_bff_user_save_service_1.AppBffUserSaveService,
        app_bff_user_phone_service_1.AppBffUserPhoneService,
        app_bff_complement_service_1.AppBffComplementService,
        app_bff_notification_service_1.AppBffNotificationService,
        app_bff_app_version_service_1.AppBffAppVersionService,
        app_bff_wpp_notification_service_1.AppBffWppNotificationService,
        app_bff_user_block_service_1.AppBffUserBlockService,
        app_bff_pending_service_1.AppBffPendingService,
        app_bff_pending_quantity_service_1.AppBffPendingQuantityService,
        app_bff_manager_password_service_1.AppBffManagerPasswordService])
], BusAppBffController);
//# sourceMappingURL=app-bff.controller.js.map