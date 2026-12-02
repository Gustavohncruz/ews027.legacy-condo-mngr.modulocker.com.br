import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import {
    AppBffAlertReadRequest,
    AppManagerAccessRequest,
    AppBffAppVersionReadRequest,
    AppBffDeliveryReadRequest,
    AppBffDeliveryRenewRequest,
    AppBffDeliveryStatusRequest,
    AppBffNotificationReadRequest,
    AppBffRecipientSearchRequest,
    AppBffSiteDeliveryReadRequest,
    AppBffUserReadRequest,
    AppBffUserVersionSaveRequest,
    AppBffWppNotificationSaveRequest,
    AppBffUserBlockSaveRequest,
    AppBffManagerCheckRequest,
    AppBffPendingListRequest,
    AppBffPendingDecideRequest,
    AppBffManagerPasswordRequest,
    AppBffManagerPasswordSaveRequest,
    AppBffManagerLoginRequest,
    AppBffPendingQuantityRequest,
    AppBffCancelDeliveryRequest,
    AppBffLegacyOpenBoxRequest,
    AppBffLegacyDeliveryTicketRequest,
    AppBffEmptyBoxesRequest,
    AppBffResolveDeliveryRequest,
    AppBffAppPermissionGrantRequest,
    AppBffAppPermissionRevokeRequest,
    AppBffUserRemoveFromMcmRequest,
    AppManagerTicketRequest,
} from "./types/app-bff-read.interface";
import { UserAddToMcmRequest } from "../ews027/user/user-add-to-mcm.interface";
import { APP_BFF_READ_TIMEOUT_MS } from "./app-bff.const";

/**
 * As leituras do app mobile contra a base legada, pelo ews027.
 *
 * Canal dedicado ao ews044: a resposta carrega os campos que o contrato do
 * Delphi exige, inclusive os que nenhum outro consumidor usa. Nao reaproveita os
 * comandos de usuario e transacao que ja existem, porque mudar aqueles para
 * atender o app arrastaria todos os consumidores deles.
 */
@Injectable()
export class BusAppBffLegacyService {

    private readonly logger = new Logger(BusAppBffLegacyService.name);

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) { }

    async readUser(request: AppBffUserReadRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews027_appBffUserRead, request, 'usuario');
    }

    async searchRecipients(request: AppBffRecipientSearchRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffRecipientSearch,
            request,
            'destinatarios',
        );
    }

    async readDeliveries(request: AppBffDeliveryReadRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews027_appBffDeliveryRead, request, 'entregas');
    }

    async readAlerts(request: AppBffAlertReadRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews027_appBffAlertRead, request, 'alertas');
    }

    async readNotification(
        request: AppBffNotificationReadRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffNotificationRead,
            request,
            'notificacao lida',
        );
    }

    async readAppVersion(
        request: AppBffAppVersionReadRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffAppVersionRead,
            request,
            'versao do app',
        );
    }

    async saveUserVersion(
        request: AppBffUserVersionSaveRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffUserVersionSave,
            request,
            'versao do aparelho',
        );
    }

    async readDeliveryStatus(
        request: AppBffDeliveryStatusRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffDeliveryStatus,
            request,
            'status das entregas',
        );
    }

    /** As entregas de um morador num condominio, na tela do sindico. */
    async readRecipientDeliveries(
        request: AppBffSiteDeliveryReadRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffRecipientDeliveryRead,
            request,
            'entregas do morador',
        );
    }

    /** As entregas do condominio inteiro. */
    async readSiteDeliveries(
        request: AppBffSiteDeliveryReadRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffSiteDeliveryRead,
            request,
            'entregas do condominio',
        );
    }

    async renewDelivery(request: AppBffDeliveryRenewRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffDeliveryRenew,
            request,
            'renovacao da entrega',
        );
    }

    async managerTicket(request: AppManagerTicketRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appManagerTicket,
            request,
            'credencial do sindico',
        );
    }

    /**
     * O morador que ja existe entrando num modulocker novo.
     *
     * E o `AddUserToMCM` do Delphi: cria ou reativa o vinculo e deixa o
     * endereco e os complementos vazios prontos para o `PUT clientUserApp`.
     */
    async addToMcm(request: UserAddToMcmRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_userAddToMcm,
            request,
            'o vinculo do morador com o modulocker',
        );
    }

    /**
     * Erro vira resposta, e nao excecao: o ews044 pergunta as duas plataformas
     * em paralelo, e uma delas fora do ar nao pode derrubar a tela inteira.
     * Quem decide o que fazer com meia resposta e a fachada de uniao.
     */
    /**
     * A escolha do morador por receber aviso no WhatsApp.
     *
     * E escrita, e usa o mesmo `ask` das leituras: a tela de perfil salva e
     * segue, e uma plataforma fora do ar nao pode derrubar o pedido.
     */
    async saveWppNotification(
        request: AppBffWppNotificationSaveRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffWppNotificationSave,
            request,
            'aviso por WhatsApp',
        );
    }

    /**
     * O bloqueio do morador pelo sindico.
     *
     * Usa o mesmo `ask` das leituras: o ews044 manda para as duas plataformas e
     * o morador costuma existir em uma so.
     */
    async saveUserBlock(
        request: AppBffUserBlockSaveRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffUserBlockSave,
            request,
            'bloqueio do morador',
        );
    }

    /** Se o usuario e sindico ativo deste lado, para o desbloqueio. */
    async checkManager(
        request: AppBffManagerCheckRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffManagerCheck,
            request,
            'conferencia do sindico',
        );
    }

    /** Quem espera a aprovacao do sindico, por instalacao. */
    async listPending(
        request: AppBffPendingListRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffPendingList,
            request,
            'autorizacoes pendentes',
        );
    }

    /** A decisao do sindico, em lote, sobre quem espera. */
    async decidePending(
        request: AppBffPendingDecideRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffPendingDecide,
            request,
            'decisao das autorizacoes',
        );
    }

    /** A senha de gestao existe para este usuario? */
    async readManagerPassword(
        request: AppBffManagerPasswordRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffManagerPasswordRead,
            request,
            'senha de gestao',
        );
    }

    /** Grava a senha de gestao. */
    async saveManagerPassword(
        request: AppBffManagerPasswordSaveRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffManagerPasswordSave,
            request,
            'senha de gestao',
        );
    }

    /** Confere a senha e devolve os modulockers que o sindico administra. */
    async managerLogin(
        request: AppBffManagerLoginRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffManagerLogin,
            request,
            'login de gestao',
        );
    }

    /** Quantas encomendas em cada instalacao que o sindico administra. */
    async readPendingQuantity(
        request: AppBffPendingQuantityRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffPendingQuantity,
            request,
            'quantidade por instalacao',
        );
    }

    /** O cancelamento de uma entrega pelo sindico. */
    async cancelDelivery(request: AppBffCancelDeliveryRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffCancelDelivery,
            request,
            'cancelamento de entrega',
        );
    }

    /** A abertura de caixa pelo gestor. */
    async adminOpenBox(request: AppBffLegacyOpenBoxRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews027_appBffAdminOpenBox, request, 'ticket de abertura');
    }

    /** A coleta de encomendas pelo gestor. */
    async adminCollect(request: AppBffLegacyDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews027_appBffAdminCollect, request, 'ticket de coleta');
    }

    /** A adicao de um item a uma entrega ja aberta. */
    async adminAddItem(request: AppBffLegacyDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews027_appBffAdminAddItem, request, 'ticket de adicao');
    }

    /** A porta que ficou aberta: concluir ou cancelar a operacao. */
    async adminBoxResolve(request: AppBffLegacyDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews027_appBffAdminBoxResolve, request, 'ticket de resolucao');
    }

    /** Conceder a permissao de usar o app. */
    async grantAppPermission(
        request: AppBffAppPermissionGrantRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffAppPermissionGrant,
            request,
            'permissao de app',
        );
    }

    /** Retirar a permissao de usar o app. */
    async revokeAppPermission(
        request: AppBffAppPermissionRevokeRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffAppPermissionRevoke,
            request,
            'retirada da permissao de app',
        );
    }

    /** Tirar o morador de um ou mais modulockers. */
    async removeUserFromMcm(
        request: AppBffUserRemoveFromMcmRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffUserRemoveFromMcm,
            request,
            'remocao do vinculo com o modulocker',
        );
    }

    /** Concluir ou cancelar uma entrega cuja porta ficou aberta. */
    async resolveDelivery(request: AppBffResolveDeliveryRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appBffResolveDelivery,
            request,
            'resolucao de porta',
        );
    }

    /** As caixas livres de uma instalacao. */
    async readEmptyBoxes(request: AppBffEmptyBoxesRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews027_appBffEmptyBoxes, request, 'caixas livres');
    }

    private async ask(
        cmd: string,
        payload: unknown,
        what: string,
    ): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, payload).pipe(timeout(APP_BFF_READ_TIMEOUT_MS))
            );

        } catch (error) {

            const errorMsg = `Falha ao ler ${what} no legado`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
    /** As janelas de acesso de gestao do usuario, uma por dia da semana. */
    async managerAccess(request: AppManagerAccessRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews027_appManagerAccess,
            request,
            'acesso de gestao',
        );
    }

}
