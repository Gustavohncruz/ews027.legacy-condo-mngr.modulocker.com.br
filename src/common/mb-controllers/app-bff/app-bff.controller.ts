import { Controller, Logger } from "@nestjs/common";
import { MessagePattern } from "@nestjs/microservices";
import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import {
    MessageBusResponse,
    MessageBusResponseCode,
} from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import {
    AppBffAlertReadRequest,
    AppBffRecipientSearchRequest,
    AppBffDeliveryReadRequest,
    AppBffUserReadRequest,
    AppBffAppVersionReadRequest,
    AppBffNotificationReadRequest,
    AppBffUserVersionSaveRequest,
    AppBffWppNotificationSaveRequest,
    AppBffUserBlockSaveRequest,
    AppBffManagerCheckRequest,
    AppBffManagerCheckResult,
    AppBffPendingListRequest,
    AppBffPendingDecideRequest,
    AppBffPendingQuantityRequest,
    AppBffCancelDeliveryRequest,
    AppBffLegacyOpenBoxRequest,
    AppBffLegacyDeliveryTicketRequest,
    AppBffEmptyBoxesRequest,
    AppBffResolveDeliveryRequest,
    AppBffAppPermissionGrantRequest,
    AppBffAppPermissionRevokeRequest,
    AppBffUserRemoveFromMcmRequest,
    AppBffManagerPasswordRequest,
    AppBffManagerPasswordSaveRequest,
    AppBffManagerLoginRequest,
    AppBffDeliveryStatusRequest,
    AppBffSiteDeliveryReadRequest,
    AppBffDeliveryRenewRequest,
    AppManagerTicketRequest,
    AppManagerAccessRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { AppBffUserService } from "src/common/services/delphi/app-bff/app-bff-user.service";
import { AppBffDeliveryService } from "src/common/services/delphi/app-bff/app-bff-delivery.service";
import {
    AppBffDeliveryStatusService,
    DeliveryStatusEmptyRequestError,
} from "src/common/services/delphi/app-bff/app-bff-delivery-status.service";
import { AppBffSiteDeliveryService } from "src/common/services/delphi/app-bff/app-bff-site-delivery.service";
import {
    AppBffDeliveryRenewService,
    DeliveryNotFoundError,
    DeliveryNotRenewableError,
} from "src/common/services/delphi/app-bff/app-bff-delivery-renew.service";
import {
    AdminTicketBoxError,
    AdminTicketDeniedError,
    AdminTicketMcmError,
    AppBffAdminTicketService,
} from "src/common/services/delphi/app-bff/app-bff-admin-ticket.service";
import { AppBffEmptyBoxesService } from "src/common/services/delphi/app-bff/app-bff-empty-boxes.service";
import {
    AppBffDoorResolveService,
    DoorNotResolvedError,
    DoorResolveNotAllowedError,
} from "src/common/services/delphi/app-bff/app-bff-door-resolve.service";
import {
    AppBffAppPermissionService,
    AppPermissionInactiveError,
    AppPermissionInstallError,
    AppPermissionPhoneError,
} from "src/common/services/delphi/app-bff/app-bff-app-permission.service";
import {
    AppBffUserRemoveService,
    UserRemoveRequestError,
} from "src/common/services/delphi/app-bff/app-bff-user-remove.service";
import {
    AppBffDeliveryCancelService,
    BoxNotReleasedError,
    CancelNotAllowedError,
} from "src/common/services/delphi/app-bff/app-bff-delivery-cancel.service";
import {
    AppBffManagerTicketService,
    ManagerTicketDeniedError,
    ManagerTicketMcmError,
} from "src/common/services/delphi/app-bff/app-bff-manager-ticket.service";
import { AppBffManagerAccessService } from "src/common/services/delphi/app-bff/app-bff-manager-access.service";
import { AppBffAlertService } from "src/common/services/delphi/app-bff/app-bff-alert.service";
import { AppBffNotificationService } from "src/common/services/delphi/app-bff/app-bff-notification.service";
import { AppBffAppVersionService } from "src/common/services/delphi/app-bff/app-bff-app-version.service";
import { AppBffRecipientService } from "src/common/services/delphi/app-bff/app-bff-recipient.service";
import {
    AppBffQrCodeService,
    QrCodeNotMineError,
} from "src/common/services/delphi/app-bff/app-bff-qrcode.service";
import {
    ActivationBlockedError,
    ActivationExpiredError,
    ActivationNotFoundError,
    ActivationNotManagerError,
    AppBffActivationService,
} from "src/common/services/delphi/app-bff/app-bff-activation.service";
import {
    AppBffLoginService,
    AppLoginDeniedError,
} from "src/common/services/delphi/app-bff/app-bff-login.service";
import {
    AppBffUserSaveService,
    AppUserSaveRefusedError,
} from "src/common/services/delphi/app-bff/app-bff-user-save.service";
import { AppBffUserPhoneService, AppUserPhoneRefusedError, AppUserPhoneUnknownError } from "src/common/services/delphi/app-bff/app-bff-user-phone.service";
import {
    AppBffComplementService,
    ComplementStandardEmptyError,
} from "src/common/services/delphi/app-bff/app-bff-complement.service";
import { AppBffWppNotificationService } from "src/common/services/delphi/app-bff/app-bff-wpp-notification.service";
import {
    AppBffUserBlockService,
    UserBlockAdminError,
} from "src/common/services/delphi/app-bff/app-bff-user-block.service";
import { AppBffPendingService } from "src/common/services/delphi/app-bff/app-bff-pending.service";
import { AppBffPendingQuantityService } from "src/common/services/delphi/app-bff/app-bff-pending-quantity.service";
import { AppBffManagerPasswordService } from "src/common/services/delphi/app-bff/app-bff-manager-password.service";
import { AppQrCodeResolveRequest } from "src/components/ec016.message.bus.modulocker.com.br/ews027/modulocker/qrcode.interface";
import {
    AppActivationCheckRequest,
    AppActivationResendRequest,
    AppActivationStartRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-activation/app-activation.interface";
import { UserAddToMcmRequest } from "src/components/ec016.message.bus.modulocker.com.br/ews027/user/user-add-to-mcm.interface";
import {
    AppLoginRequest,
    AppRenewGuidRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-login/app-login.interface";
import { AppUserSaveRequest } from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-user/app-user-save.interface";
import { AppUserPhoneChangeRequest } from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-user/app-user-phone-change.interface";
import { AppComplementStandardRequest } from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-complement/app-complement.interface";
import { AppBffUserLookup } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * O canal dedicado do app mobile contra a base legada.
 *
 * Separado do `BusUserController` de proposito: aquele serve os consumidores
 * internos, este serve o contrato do Delphi que os dois apps leem. Um nao pode
 * mudar por causa do outro.
 */
/**
 * O texto de erro que vai para o log.
 *
 * `JSON.stringify` de um `Error` devolve **`{}`**: `message` e `stack` nao sao
 * propriedades enumeraveis. O log ficava literalmente `Falha ao gravar o
 * morador do app -> {}`, e uma coluna inexistente, um truncamento e uma queda
 * de conexao viravam a mesma linha inutil — que e exatamente o que se precisa
 * distinguir quando o cadastro para.
 */
class AppBffErrorText {
    static of(error: unknown): string {
        if (error instanceof Error) return error.stack ?? error.message;

        return JSON.stringify(error);
    }
}

@Controller()
export class BusAppBffController {

    private readonly logger = new Logger(BusAppBffController.name);

    constructor(
        private readonly appBffUserService: AppBffUserService,
        private readonly appBffDeliveryService: AppBffDeliveryService,
        private readonly appBffDeliveryStatusService: AppBffDeliveryStatusService,
        private readonly appBffSiteDeliveryService: AppBffSiteDeliveryService,
        private readonly appBffDeliveryRenewService: AppBffDeliveryRenewService,
        private readonly appBffDeliveryCancelService: AppBffDeliveryCancelService,
        private readonly appBffAdminTicketService: AppBffAdminTicketService,
        private readonly appBffEmptyBoxesService: AppBffEmptyBoxesService,
        private readonly appBffDoorResolveService: AppBffDoorResolveService,
        private readonly appBffAppPermissionService: AppBffAppPermissionService,
        private readonly appBffUserRemoveService: AppBffUserRemoveService,
        private readonly appBffManagerTicketService: AppBffManagerTicketService,
        private readonly appBffManagerAccessService: AppBffManagerAccessService,
        private readonly appBffAlertService: AppBffAlertService,
        private readonly appBffRecipientService: AppBffRecipientService,
        private readonly appBffQrCodeService: AppBffQrCodeService,
        private readonly appBffActivationService: AppBffActivationService,
        private readonly appBffLoginService: AppBffLoginService,
        private readonly appBffUserSaveService: AppBffUserSaveService,
        private readonly appBffUserPhoneService: AppBffUserPhoneService,
        private readonly appBffComplementService: AppBffComplementService,
        private readonly appBffNotificationService: AppBffNotificationService,
        private readonly appBffAppVersionService: AppBffAppVersionService,
        private readonly appBffWppNotificationService: AppBffWppNotificationService,
        private readonly appBffUserBlockService: AppBffUserBlockService,
        private readonly appBffPendingService: AppBffPendingService,
        private readonly appBffPendingQuantityService: AppBffPendingQuantityService,
        private readonly appBffManagerPasswordService: AppBffManagerPasswordService,
    ) { }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffUserRead })
    async handleUserRead(request: AppBffUserReadRequest): Promise<MessageBusResponse> {

        try {

            const user = await this.appBffUserService.readUser(request);

            /**
             * Usuario que nao existe no legado nao e erro: o ews044 pergunta as
             * duas plataformas em paralelo, e o normal e uma delas nao conhecer.
             */
            return {
                code: MessageBusResponseCode.Ok,
                message: user ? 'Usuario encontrado' : 'Usuario nao encontrado no legado',
                payload: user,
            };

        } catch (error) {

            const message = 'Falha ao ler o usuario do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffDeliveryRead })
    async handleDeliveryRead(request: AppBffDeliveryReadRequest): Promise<MessageBusResponse> {

        try {

            const deliveries = await this.appBffDeliveryService.readDeliveries(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: `${deliveries.length} entrega(s) em aberto`,
                payload: deliveries,
            };

        } catch (error) {

            const message = 'Falha ao ler as entregas do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * O estado atual das entregas que o app ja tem em mao.
     *
     * Nao ha filtro por usuario, como no legado: quem informa a entrega recebe o
     * estado dela.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffDeliveryStatus })
    async handleDeliveryStatus(request: AppBffDeliveryStatusRequest): Promise<MessageBusResponse> {

        try {

            const status = await this.appBffDeliveryStatusService.readStatus(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: `${status.length} entrega(s) consultada(s)`,
                payload: status,
            };

        } catch (error) {

            if (error instanceof DeliveryStatusEmptyRequestError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = 'Falha ao consultar o status das entregas';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** As entregas de um morador num condominio, na tela do sindico. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffRecipientDeliveryRead })
    async handleRecipientDeliveryRead(
        request: AppBffSiteDeliveryReadRequest,
    ): Promise<MessageBusResponse> {

        return this.siteDeliveries(request, 'do morador');
    }

    /**
     * As entregas do condominio inteiro.
     *
     * O `userId` e ignorado aqui de proposito: e a leitura sem recorte.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffSiteDeliveryRead })
    async handleSiteDeliveryRead(
        request: AppBffSiteDeliveryReadRequest,
    ): Promise<MessageBusResponse> {

        return this.siteDeliveries({ ...request, userId: undefined }, 'do condominio');
    }

    private async siteDeliveries(
        request: AppBffSiteDeliveryReadRequest,
        what: string,
    ): Promise<MessageBusResponse> {

        try {

            const deliveries = await this.appBffSiteDeliveryService.readDeliveries(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: `${deliveries.length} entrega(s) ${what}`,
                payload: deliveries,
            };

        } catch (error) {

            const message = `Falha ao ler as entregas ${what}`;
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * Pede a renovacao do prazo de uma entrega.
     *
     * Enfileira o comando que o servico de fila do Delphi consome; a validade
     * nova nao volta na resposta porque no legado ela tambem nao voltava.
     */
    /**
     * O cancelamento de uma entrega pelo sindico.
     *
     * Recusa e falha do equipamento saem as duas como `BadRequest`, como no
     * Delphi, que rende 400 com a mensagem nos dois casos
     * (`Controller.Transaction.pas:226`). O que a tela mostra e o texto, e ele
     * distingue "voce nao pode cancelar" de "a caixa nao abriu".
     */
    /**
     * Os quatro tickets de operacao do gestor.
     *
     * O ticket nao vai ao equipamento: e a credencial que o gestor apresenta.
     * Recusa de gestor e caixa invalida sao desfechos de negocio e vao para a
     * tela; o resto e falha.
     */
    /**
     * As caixas livres de uma instalacao.
     *
     * Lista vazia e resposta boa: instalacao lotada nao tem caixa livre, e a
     * tela do gestor mostra isso.
     */
    /**
     * Concluir ou cancelar a entrega cuja porta ficou aberta.
     *
     * Entrega inexistente e recusa do equipamento saem separadas: a primeira e
     * `NotFound`, a segunda `BadRequest` com a mensagem do device — a tela
     * precisa distinguir "essa entrega nao existe" de "a porta nao respondeu".
     */
    /**
     * Conceder e retirar a permissao de usar o app.
     *
     * Quem chama e o ews034, e nao o app. Condominio e telefone invalidos sao
     * recusa de negocio e vao com a mensagem, como no Delphi, que rende 400.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffAppPermissionGrant })
    async handleAppPermissionGrant(
        request: AppBffAppPermissionGrantRequest,
    ): Promise<MessageBusResponse> {
        return this.appPermission(
            () => this.appBffAppPermissionService.grant(request),
            'conceder a permissao de app',
        );
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffAppPermissionRevoke })
    async handleAppPermissionRevoke(
        request: AppBffAppPermissionRevokeRequest,
    ): Promise<MessageBusResponse> {
        return this.appPermission(
            () => this.appBffAppPermissionService.revoke(request),
            'retirar a permissao de app',
        );
    }

    /**
     * O sindico tira o morador de um ou mais modulockers.
     *
     * Morador ou lista de modulockers ausentes sao recusa de negocio, e vao com
     * a mensagem: o Delphi rende 400 para o mesmo caso.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffUserRemoveFromMcm })
    async handleUserRemoveFromMcm(
        request: AppBffUserRemoveFromMcmRequest,
    ): Promise<MessageBusResponse> {

        try {

            const resultado = await this.appBffUserRemoveService.remove(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'vinculo removido',
                payload: resultado,
            };

        } catch (error) {

            if (error instanceof UserRemoveRequestError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = 'Falha ao remover o vinculo com o modulocker';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    private async appPermission(
        executar: () => Promise<unknown>,
        oQue: string,
    ): Promise<MessageBusResponse> {

        try {

            const resultado = await executar();

            return {
                code: MessageBusResponseCode.Ok,
                message: `permissao de app atualizada`,
                payload: resultado,
            };

        } catch (error) {

            if (error instanceof AppPermissionInstallError
                || error instanceof AppPermissionPhoneError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            if (error instanceof AppPermissionInactiveError)
                return { code: MessageBusResponseCode.Conflict, message: error.message };

            const message = `Falha ao ${oQue}`;
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffResolveDelivery })
    async handleResolveDelivery(request: AppBffResolveDeliveryRequest): Promise<MessageBusResponse> {

        try {

            await this.appBffDoorResolveService.resolve(request);

            return { code: MessageBusResponseCode.Ok, message: 'porta resolvida' };

        } catch (error) {

            if (error instanceof DoorResolveNotAllowedError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            if (error instanceof DoorNotResolvedError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = 'Falha ao resolver a porta';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffEmptyBoxes })
    async handleEmptyBoxes(request: AppBffEmptyBoxesRequest): Promise<MessageBusResponse> {

        try {

            const caixas = await this.appBffEmptyBoxesService.read(String(request?.siteId ?? ''));

            return {
                code: MessageBusResponseCode.Ok,
                message: `${caixas.length} caixa(s) livre(s)`,
                payload: caixas,
            };

        } catch (error) {

            const message = 'Falha ao ler as caixas livres';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffAdminOpenBox })
    async handleAdminOpenBox(request: AppBffLegacyOpenBoxRequest): Promise<MessageBusResponse> {
        return this.ticket(
            () => this.appBffAdminTicketService.openMenu(
                Number(request?.idMcm), Number(request?.idUsuario),
            ),
            'abertura',
        );
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffAdminCollect })
    async handleAdminCollect(request: AppBffLegacyDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ticket(
            () => this.appBffAdminTicketService.collect(
                Number(request?.idTransacao), Number(request?.idUsuario), Number(request?.tag),
            ),
            'coleta',
        );
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffAdminAddItem })
    async handleAdminAddItem(request: AppBffLegacyDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ticket(
            () => this.appBffAdminTicketService.addItem(
                Number(request?.idTransacao), Number(request?.idUsuario), Number(request?.tag),
            ),
            'adicao de item',
        );
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffAdminBoxResolve })
    async handleAdminBoxResolve(request: AppBffLegacyDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ticket(
            () => this.appBffAdminTicketService.boxResolve(
                Number(request?.idTransacao), Number(request?.idUsuario), Number(request?.tag),
            ),
            'resolucao de porta',
        );
    }

    private async ticket(
        emitir: () => Promise<{ ticket: string; descr: string }>,
        oQue: string,
    ): Promise<MessageBusResponse> {

        try {

            const emitido = await emitir();

            return {
                code: MessageBusResponseCode.Ok,
                message: `ticket de ${oQue} emitido`,
                payload: emitido,
            };

        } catch (error) {

            if (error instanceof AdminTicketDeniedError || error instanceof AdminTicketMcmError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            if (error instanceof AdminTicketBoxError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = `Falha ao emitir o ticket de ${oQue}`;
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffCancelDelivery })
    async handleCancelDelivery(request: AppBffCancelDeliveryRequest): Promise<MessageBusResponse> {

        try {

            await this.appBffDeliveryCancelService.cancel(request);

            return { code: MessageBusResponseCode.Ok, message: 'Entrega cancelada' };

        } catch (error) {

            if (error instanceof CancelNotAllowedError || error instanceof BoxNotReleasedError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = 'Falha ao cancelar a entrega';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffDeliveryRenew })
    async handleDeliveryRenew(request: AppBffDeliveryRenewRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffDeliveryRenewService.renew(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Renovacao pedida',
                payload: result,
            };

        } catch (error) {

            if (error instanceof DeliveryNotFoundError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            /** Estado que nao admite renovacao e recusa de negocio: vai para a tela. */
            if (error instanceof DeliveryNotRenewableError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = 'Falha ao renovar a entrega';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * A credencial permanente do sindico.
     *
     * **`NotFound` aqui quer dizer "nao e sindico deste modulocker"**, e e o que
     * o Delphi responde como 204: a tela do app fica sem credencial, e nao em
     * erro.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appManagerTicket })
    async handleManagerTicket(request: AppManagerTicketRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffManagerTicketService.issue(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Credencial de sindico emitida',
                payload: result,
            };

        } catch (error) {

            if (error instanceof ManagerTicketDeniedError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            if (error instanceof ManagerTicketMcmError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = 'Falha ao emitir a credencial do sindico';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * As janelas de acesso de gestao do usuario.
     *
     * Lista vazia **nao e `NotFound`**: quem nao administra nada e um usuario
     * comum, e o ews044 pergunta as duas plataformas em paralelo — recusa aqui
     * derrubaria a resposta da outra. Vai `Ok` com array vazio, como a leitura
     * de usuario faz com morador que so existe do outro lado.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appManagerAccess })
    async handleManagerAccess(request: AppManagerAccessRequest): Promise<MessageBusResponse> {

        try {

            const rows = await this.appBffManagerAccessService.read(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: rows.length
                    ? 'Acesso de gestao lido'
                    : 'Usuario sem acesso de gestao',
                payload: rows,
            };

        } catch (error) {

            const message = 'Falha ao ler o acesso de gestao';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * Leitura que consome: o Delphi marca como lido tudo que devolve, entao
     * cada alerta chega ao app uma vez so.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffAlertRead })
    async handleAlertRead(request: AppBffAlertReadRequest): Promise<MessageBusResponse> {

        try {

            const alerts = await this.appBffAlertService.readAlerts(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: `${alerts.length} alerta(s) nao lido(s)`,
                payload: alerts,
            };

        } catch (error) {

            const message = 'Falha ao ler os alertas do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * O ack do push, e nao a leitura da lista.
     *
     * Sem linha marcada responde `NotFound`, como o Delphi responde 400: o
     * `PUSHGUID` que chegou nao esta na base. Quem chama e o tratamento do push
     * no app, que descarta a resposta de qualquer jeito.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffNotificationRead })
    async handleNotificationRead(
        request: AppBffNotificationReadRequest,
    ): Promise<MessageBusResponse> {

        try {

            const marked = await this.appBffNotificationService.acknowledge(request);

            return marked
                ? { code: MessageBusResponseCode.Ok, message: 'Notificacao marcada' }
                : { code: MessageBusResponseCode.NotFound, message: 'Notificacao nao localizada' };

        } catch (error) {

            const message = 'Falha ao marcar a notificacao como recebida';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** A versao publicada na loja, do `MLPARAME`. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffAppVersionRead })
    async handleAppVersionRead(
        request: AppBffAppVersionReadRequest,
    ): Promise<MessageBusResponse> {

        try {

            const version = await this.appBffAppVersionService.readAppVersion(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: `Versao ${version.buildNumber || '(vazia)'}`,
                payload: version,
            };

        } catch (error) {

            const message = 'Falha ao ler a versao publicada do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** A versao que aquele aparelho esta rodando, no `MLUSUARIO`. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffUserVersionSave })
    async handleUserVersionSave(
        request: AppBffUserVersionSaveRequest,
    ): Promise<MessageBusResponse> {

        try {

            await this.appBffAppVersionService.saveUserVersion(request);

            return { code: MessageBusResponseCode.Ok, message: 'Versao do aparelho gravada' };

        } catch (error) {

            const message = 'Falha ao gravar a versao do aparelho';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffRecipientSearch })
    async handleRecipientSearch(
        request: AppBffRecipientSearchRequest,
    ): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffRecipientService.search(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: `${result.total} destinatario(s)`,
                payload: result,
            };

        } catch (error) {

            const message = 'Falha ao buscar destinatarios do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * De qual modulocker e o QRCode lido pela camera.
     *
     * **`NotFound` aqui quer dizer "esse QRCode nao e meu"**, e nao erro: o
     * ews044 sonda as duas plataformas, e o normal e uma delas nao reconhecer.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appQrCodeResolve })
    async handleQrCodeResolve(request: AppQrCodeResolveRequest): Promise<MessageBusResponse> {

        try {

            const resolved = this.appBffQrCodeService.resolve(request?.ticket);

            return {
                code: MessageBusResponseCode.Ok,
                message: `QRCode do modulocker ${resolved.idMcm}`,
                payload: resolved,
            };

        } catch (error) {

            if (error instanceof QrCodeNotMineError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            const message = 'Falha ao resolver o QRCode de cadastro';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * O morador que ja existe entrando num modulocker novo.
     *
     * E o `AddUserToMCM` do Delphi, sem o SMS: o morador ja esta logado, e o
     * codigo pertence ao cadastro. O vinculo, o endereco daquele modulocker e os
     * complementos vazios ficam prontos para o `PUT clientUserApp` preencher.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_userAddToMcm })
    async handleUserAddToMcm(request: UserAddToMcmRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffActivationService.addToMcm(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: result.alreadyLinked ? 'Morador ja estava no modulocker' : 'Morador vinculado ao modulocker',
                payload: result,
            };

        } catch (error) {

            const message = 'Falha ao vincular o morador ao modulocker';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** Cria ou reaproveita o morador pendente e pede o envio do codigo. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appActivationStart })
    async handleActivationStart(request: AppActivationStartRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffActivationService.start(request);

            return {
                code: MessageBusResponseCode.Created,
                message: 'Codigo de ativacao enfileirado',
                payload: result,
            };

        } catch (error) {

            const message = 'Falha ao iniciar a ativacao do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * Reenvia o codigo para quem ja tem cadastro.
     *
     * As tres telas do app que pedem isso caem aqui: o destinatario que ja
     * existe, o reenviar e a troca de numero. **`NotFound` e telefone sem
     * cadastro** e `Conflict` e cadastro bloqueado — o app tem tela diferente
     * para os dois, e colapsar em erro generico manda o morador tentar de novo
     * o que nunca vai funcionar.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appActivationResend })
    async handleActivationResend(request: AppActivationResendRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffActivationService.resend(request);

            return {
                code: MessageBusResponseCode.Created,
                message: 'Codigo de ativacao reenviado',
                payload: result,
            };

        } catch (error) {

            if (error instanceof ActivationNotFoundError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            if (error instanceof ActivationBlockedError)
                return { code: MessageBusResponseCode.Conflict, message: error.message };

            if (error instanceof ActivationNotManagerError)
                return { code: MessageBusResponseCode.Forbidden, message: error.message };

            const message = 'Falha ao reenviar o codigo de ativacao';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * Confere o codigo e devolve o morador.
     *
     * A resposta carrega o usuario inteiro, montado pela mesma leitura que
     * serve o `GET /clientUserApp`: o app so aceita este passo quando o
     * `MCMLIST` vem com complemento em todos os vinculos.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appActivationCheck })
    async handleActivationCheck(request: AppActivationCheckRequest): Promise<MessageBusResponse> {

        try {

            const idUsuario = await this.appBffActivationService.check(request?.tokenHash);

            const user = await this.appBffUserService.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(idUsuario),
            });

            if (!user)
                return {
                    code: MessageBusResponseCode.NotFound,
                    message: 'Usuario do codigo nao encontrado',
                };

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Codigo conferido',
                payload: { user },
            };

        } catch (error) {

            if (error instanceof ActivationExpiredError)
                return { code: MessageBusResponseCode.RequestTimeout, message: error.message };

            if (error instanceof ActivationNotFoundError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            const message = 'Falha ao conferir o codigo de ativacao';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** O `login_mobile`, nos dois formatos de credencial. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appLogin })
    async handleLogin(request: AppLoginRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffLoginService.login(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Credencial aceita',
                payload: result,
            };

        } catch (error) {

            /** Credencial recusada nao vira log de erro: e o caso comum de digitacao. */
            if (error instanceof AppLoginDeniedError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            const message = 'Falha ao autenticar o app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** Sorteia a chave de dados nova. No legado ela rotaciona a cada cadastro. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appRenewGuid })
    async handleRenewGuid(request: AppRenewGuidRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffLoginService.renewGuid(request?.idUsuario);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Chave de dados renovada',
                payload: result,
            };

        } catch (error) {

            if (error instanceof AppLoginDeniedError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            const message = 'Falha ao renovar a chave de dados';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** Grava o morador e devolve a chave de dados que o app guarda. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appUserSave })
    async handleUserSave(request: AppUserSaveRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffUserSaveService.save(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Morador gravado',
                payload: result,
            };

        } catch (error) {

            /** Corpo recusado e resposta de negocio: o app mostra o motivo na tela. */
            if (error instanceof AppUserSaveRefusedError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = 'Falha ao gravar o morador do app';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * A troca do telefone do destinatario, pelo app do sindico.
     *
     * `BadRequest` e numero curto ou numero que ja e de outro morador: a tela
     * mostra o motivo e o sindico corrige o campo. `NotFound` e o morador que o
     * legado nao conhece, e o BFF segue para a plataforma nova.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appUserPhoneChange })
    async handleUserPhoneChange(request: AppUserPhoneChangeRequest): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffUserPhoneService.changePhone(request);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Telefone do morador trocado',
                payload: result,
            };

        } catch (error) {

            if (error instanceof AppUserPhoneRefusedError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            if (error instanceof AppUserPhoneUnknownError)
                return { code: MessageBusResponseCode.NotFound, message: error.message };

            const message = 'Falha ao trocar o telefone do morador';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** Os complementos de endereco que a tela de cadastro oferece. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appComplementStandard })
    async handleComplementStandard(
        request: AppComplementStandardRequest,
    ): Promise<MessageBusResponse> {

        try {

            const result = await this.appBffComplementService.readStandard(request?.idMcm);

            return {
                code: MessageBusResponseCode.Ok,
                message: `${result.kinds.length} tipo(s) de complemento`,
                payload: result,
            };

        } catch (error) {

            /** Sem padrao cadastrado o Delphi responde 204, e o app trata como tela vazia. */
            if (error instanceof ComplementStandardEmptyError)
                return { code: MessageBusResponseCode.NoContent, message: error.message };

            const message = 'Falha ao ler os complementos de endereco';
            this.logger.error(`${message} -> ${AppBffErrorText.of(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }
    /**
     * O aviso por WhatsApp do morador.
     *
     * Morador que nao existe no legado responde `saved: false`, e nao erro: o
     * ews044 manda a escrita para as duas plataformas e quem so vive na
     * plataforma nova faria esta falhar sempre.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffWppNotificationSave })
    async handleWppNotificationSave(
        request: AppBffWppNotificationSaveRequest,
    ): Promise<MessageBusResponse> {

        try {

            const gravado = await this.appBffWppNotificationService.save(
                Number(request.userId),
                request.notify,
            );

            return {
                code: MessageBusResponseCode.Ok,
                message: gravado
                    ? 'aviso por WhatsApp gravado'
                    : 'morador nao existe no legado',
                payload: { saved: gravado },
            };

        } catch (error) {

            const message = 'Falha ao gravar o aviso por WhatsApp';

            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * O bloqueio do morador pelo sindico.
     *
     * Morador que nao existe no legado responde `saved: false`, e nao erro: o
     * ews044 manda para as duas plataformas e quem so vive na nova faria esta
     * falhar sempre.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffUserBlockSave })
    async handleUserBlockSave(
        request: AppBffUserBlockSaveRequest,
    ): Promise<MessageBusResponse> {

        try {

            const gravado = await this.appBffUserBlockService.save(
                Number(request.userId),
                request.blocked,
                request.decidedBy,
                request.adminVerified === true,
            );

            return {
                code: MessageBusResponseCode.Ok,
                message: gravado ? 'bloqueio gravado' : 'morador nao existe no legado',
                payload: { saved: gravado },
            };

        } catch (error) {

            /** Quem desbloqueia sem administrar nada e recusa de negocio. */
            if (error instanceof UserBlockAdminError)
                return { code: MessageBusResponseCode.BadRequest, message: error.message };

            const message = 'Falha ao gravar o bloqueio do morador';

            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * Se o usuario e sindico ativo no legado, a conferencia do desbloqueio.
     *
     * Quem nao existe aqui responde `active: false`, e nao erro: o ews044
     * pergunta as duas plataformas e basta uma confirmar.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffManagerCheck })
    async handleManagerCheck(request: AppBffManagerCheckRequest): Promise<MessageBusResponse> {

        try {

            const payload: AppBffManagerCheckResult = {
                active: await this.appBffUserBlockService.isActiveManager(Number(request.userId) || 0),
            };

            return { code: MessageBusResponseCode.Ok, message: 'sindico conferido', payload };

        } catch (error) {

            const message = 'Falha ao conferir o sindico';

            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * Quem espera a aprovacao do sindico numa instalacao.
     *
     * Lista vazia e resposta boa: instalacao sem pendente e o caso comum.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffPendingList })
    async handlePendingList(request: AppBffPendingListRequest): Promise<MessageBusResponse> {

        try {

            const pendentes = await this.appBffPendingService.list(String(request.siteId ?? ''));

            return {
                code: MessageBusResponseCode.Ok,
                message: `${pendentes.length} autorizacao(oes) pendente(s)`,
                payload: pendentes,
            };

        } catch (error) {

            const message = 'Falha ao listar as autorizacoes pendentes';

            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /** A decisao do sindico sobre quem espera, em lote. */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffPendingDecide })
    async handlePendingDecide(request: AppBffPendingDecideRequest): Promise<MessageBusResponse> {

        try {

            const alcancados = await this.appBffPendingService.decide(
                request.items,
                request.approved,
                Number(request.decidedBy) || 0,
            );

            return {
                code: MessageBusResponseCode.Ok,
                message: `${alcancados} vinculo(s) alcancado(s)`,
                payload: { decided: alcancados },
            };

        } catch (error) {

            const message = 'Falha ao decidir as autorizacoes pendentes';

            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * Quantas encomendas em cada instalacao que o sindico administra.
     *
     * Lista vazia e resposta boa: sindico sem instalacao administrada nao tem o
     * que contar.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffPendingQuantity })
    async handlePendingQuantity(
        request: AppBffPendingQuantityRequest,
    ): Promise<MessageBusResponse> {

        try {

            const quantidades = await this.appBffPendingQuantityService.read(
                Number(request.userId),
            );

            return {
                code: MessageBusResponseCode.Ok,
                message: `${quantidades.length} instalacao(oes)`,
                payload: quantidades,
            };

        } catch (error) {

            const message = 'Falha ao contar as encomendas por instalacao';

            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * O sindico ja tem senha de gestao?
     *
     * Sem senha nao e erro: a tela usa isso para decidir entre pedir a senha e
     * oferecer o cadastro dela.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffManagerPasswordRead })
    async handleManagerPasswordRead(
        request: AppBffManagerPasswordRequest,
    ): Promise<MessageBusResponse> {

        try {

            const existe = await this.appBffManagerPasswordService.has(Number(request.userId));

            return {
                code: MessageBusResponseCode.Ok,
                message: existe ? 'senha de gestao cadastrada' : 'sem senha de gestao',
                payload: { hasPassword: existe },
            };

        } catch (error) {

            const message = 'Falha ao ler a senha de gestao';

            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffManagerPasswordSave })
    async handleManagerPasswordSave(
        request: AppBffManagerPasswordSaveRequest,
    ): Promise<MessageBusResponse> {

        try {

            const gravado = await this.appBffManagerPasswordService.save(
                Number(request.userId),
                request.password ?? '',
            );

            return {
                code: MessageBusResponseCode.Ok,
                message: gravado ? 'senha de gestao gravada' : 'morador nao existe no legado',
                payload: { saved: gravado },
            };

        } catch (error) {

            const message = 'Falha ao gravar a senha de gestao';

            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

    /**
     * O login de gestao.
     *
     * Senha errada e usuario inexistente dao o mesmo `NotFound`, como no Delphi
     * — distinguir contaria a quem tenta que aquele usuario existe.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_appBffManagerLogin })
    async handleManagerLogin(request: AppBffManagerLoginRequest): Promise<MessageBusResponse> {

        try {

            const entrou = await this.appBffManagerPasswordService.login(
                Number(request.userId),
                request.password ?? '',
            );

            if (!entrou) {
                return { code: MessageBusResponseCode.NotFound, message: 'credencial de gestao invalida' };
            }

            return {
                code: MessageBusResponseCode.Ok,
                message: `${entrou.mcmIds.length} modulocker(s) sob gestao`,
                payload: entrou,
            };

        } catch (error) {

            const message = 'Falha no login de gestao';
            this.logger.error(`${message} -> ${error instanceof Error ? error.message : error}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }

}
