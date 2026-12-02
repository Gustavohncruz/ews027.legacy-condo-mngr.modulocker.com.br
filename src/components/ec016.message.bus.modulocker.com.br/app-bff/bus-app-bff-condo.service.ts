import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import {
    AppBffRecipientSearchRequest,
    AppBffUserReadRequest,
    AppBffUserVersionSaveRequest,
    AppBffWppNotificationSaveRequest,
    AppBffUserBlockSaveRequest,
    AppBffManagerCheckRequest,
    AppBffPendingListRequest,
    AppBffPendingDecideRequest,
    AppBffAdminOpenBoxRequest,
    AppBffAgentByPhoneRequest,
    AppBffUserRemoveFromCondoRequest,
    AppBffManagerDevicesRequest,
} from "./types/app-bff-read.interface";
import { APP_BFF_READ_TIMEOUT_MS } from "./app-bff.const";

/**
 * As leituras do app mobile contra a plataforma nova, pelo ews034.
 *
 * Canal dedicado ao ews044, ao lado dos comandos de residente e condominio que
 * ja existem — e nao no lugar deles. Aqui a resposta e moldada pelo que as telas
 * do app precisam; la, pelo que a plataforma modela.
 *
 * Quem usa o app de gestao tem duas identidades neste servico: o agente, que da
 * o escopo dos condominios administrados, e a conta de morador, que guarda a
 * chave do aparelho. A juncao entre as duas e o telefone, e ela acontece do lado
 * do ews034 — o ews044 pergunta uma vez so.
 */
@Injectable()
export class BusAppBffCondoService {

    private readonly logger = new Logger(BusAppBffCondoService.name);

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy
    ) { }

    async readUser(request: AppBffUserReadRequest): Promise<MessageBusResponse> {
        return this.ask(MessageBusServicesName.ews034_appBffUserRead, request, 'usuario');
    }

    async searchRecipients(request: AppBffRecipientSearchRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffRecipientSearch,
            request,
            'destinatarios',
        );
    }

    /**
     * A versao que o aparelho esta rodando.
     *
     * E escrita, e usa o mesmo `ask` das leituras de proposito: quem chama e o
     * boot do app, que nao espera resposta e nao pode ser derrubado por uma
     * plataforma fora do ar.
     */
    async saveUserVersion(
        request: AppBffUserVersionSaveRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffUserVersionSave,
            request,
            'versao do aparelho',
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
            MessageBusServicesName.ews034_appBffWppNotificationSave,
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
            MessageBusServicesName.ews034_appBffUserBlockSave,
            request,
            'bloqueio do morador',
        );
    }

    /** Se o usuario e sindico ativo deste lado, para o desbloqueio. */
    async checkManager(
        request: AppBffManagerCheckRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffManagerCheck,
            request,
            'conferencia do sindico',
        );
    }

    /** Quem espera a aprovacao do sindico, por instalacao. */
    async listPending(
        request: AppBffPendingListRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffPendingList,
            request,
            'autorizacoes pendentes',
        );
    }

    /** A decisao do sindico, em lote, sobre quem espera. */
    /** O gestor, pelo telefone: o `adminId` que o ews006 pede. */
    async agentByPhone(request: AppBffAgentByPhoneRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffAgentByPhone,
            request,
            'gestor por telefone',
        );
    }

    /** Os aparelhos dos sindicos do condominio, para o alerta da porta aberta. */
    async managerDevices(request: AppBffManagerDevicesRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffManagerDevices,
            request,
            'aparelhos dos sindicos',
        );
    }

    /** O ticket de abertura de caixa pelo gestor. */
    async adminOpenBoxTicket(
        request: AppBffAdminOpenBoxRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffAdminOpenBoxTicket,
            request,
            'ticket de abertura',
        );
    }

    async decidePending(
        request: AppBffPendingDecideRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffPendingDecide,
            request,
            'decisao das autorizacoes',
        );
    }

    /** Tirar o morador dos condominios dos modulockers dados. */
    async removeUserFromCondo(
        request: AppBffUserRemoveFromCondoRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffUserRemoveFromCondo,
            request,
            'remocao do morador do condominio',
        );
    }

    /** A credencial permanente do sindico. */
    async managerCredential(request: AppBffAdminOpenBoxRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews034_appBffManagerCredential,
            request,
            'credencial do sindico',
        );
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

            const errorMsg = `Falha ao ler ${what} na plataforma nova`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
