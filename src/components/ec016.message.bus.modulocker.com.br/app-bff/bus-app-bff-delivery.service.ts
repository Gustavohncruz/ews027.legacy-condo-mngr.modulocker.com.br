import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import {
    AppBffDeliveryReadRequest,
    AppBffDeliveryStatusRequest,
    AppBffDeliveryCountRequest,
    AppBffRecipientDeliveryCountRequest,
    AppBffCondoDeliveryReadRequest,
    AppBffDeliveryTicketRequest,
    AppBffDeliveryActionRequest,
    AppBffOccupiedBoxesRequest,
} from "./types/app-bff-read.interface";
import { APP_BFF_READ_TIMEOUT_MS } from "./app-bff.const";

/**
 * As entregas do app mobile na plataforma nova, pelo ews006.
 *
 * Entrega e QR Code vivem aqui, e nao no ews034 — e por isso que a leitura de
 * credencial do app precisa de um canal proprio neste servico.
 *
 * A senha vem cifrada com a chave do cofre. Quem a traduz para a chave do
 * aparelho e o ews044, que e quem sabe de quem e a requisicao.
 */
@Injectable()
export class BusAppBffDeliveryService {

    private readonly logger = new Logger(BusAppBffDeliveryService.name);

    constructor(
        @Inject(MessageBusClients.busEws006Client)
        private readonly client: ClientProxy
    ) { }

    async readDeliveries(request: AppBffDeliveryReadRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffDeliveryRead,
            request,
            'ler entregas na plataforma nova',
        );
    }

    /** O estado de cada entrega, pelo inteiro que o app conhece. */
    async readDeliveryStatus(request: AppBffDeliveryStatusRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffDeliveryStatus,
            request,
            'ler o status das entregas na plataforma nova',
        );
    }

    /** Quantas entregas por condominio, nos estados pedidos. */
    async countDeliveries(request: AppBffDeliveryCountRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffDeliveryCount,
            request,
            'contar as entregas na plataforma nova',
        );
    }

    /** As entregas de cada destinatario nos equipamentos pedidos, nos estados pedidos. */
    async countRecipientDeliveries(request: AppBffRecipientDeliveryCountRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffRecipientDeliveryCount,
            request,
            'contar as entregas dos destinatarios na plataforma nova',
        );
    }

    /** As entregas de um condominio, ou de um morador nele, para as listas do sindico. */
    async readCondoDeliveries(request: AppBffCondoDeliveryReadRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffCondoDeliveryRead,
            request,
            'ler as entregas do condominio na plataforma nova',
        );
    }

    /** A coleta de uma entrega pelo gestor. */
    async collectTicket(request: AppBffDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffCollectTicket,
            request,
            'emitir o ticket de coleta',
        );
    }

    /** A adicao de um item a uma entrega ja aberta. */
    async appendTicket(request: AppBffDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffAppendTicket,
            request,
            'emitir o ticket de adicao de item',
        );
    }

    /** A porta que ficou aberta: concluir ou cancelar a operacao. */
    async boxResolveTicket(request: AppBffDeliveryTicketRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffBoxResolveTicket,
            request,
            'emitir o ticket de resolucao',
        );
    }

    /** A renovacao do prazo de uma entrega, pelo gestor. */
    async renewDelivery(request: AppBffDeliveryActionRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffDeliveryRenew,
            request,
            'renovar a entrega',
        );
    }

    /** O cancelamento de uma entrega, pelo gestor. */
    async cancelDelivery(request: AppBffDeliveryActionRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffDeliveryCancel,
            request,
            'cancelar a entrega',
        );
    }

    /** Quais caixas destes equipamentos estao ocupadas por entrega aberta. */
    async occupiedBoxes(request: AppBffOccupiedBoxesRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews006_appBffOccupiedBoxes,
            request,
            'ler as caixas ocupadas',
        );
    }

    private async ask(
        cmd: string,
        request: unknown,
        oQue: string,
    ): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, request).pipe(timeout(APP_BFF_READ_TIMEOUT_MS))
            );

        } catch (error) {

            const errorMsg = `Falha ao ${oQue}`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
