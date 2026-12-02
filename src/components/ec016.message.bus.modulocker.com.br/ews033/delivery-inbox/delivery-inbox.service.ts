import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import {
    DeliveryInboxExhaustedListRequest,
    DeliveryInboxRetriggerRequest,
} from "src/components/ec010.types.modulocker.com.br/ews033/delivery-inbox/delivery-inbox-exhausted.interface";
import { SyncTimelineRequest } from "src/components/ec010.types.modulocker.com.br/ews033/sync-timeline/sync-timeline.interface";
import { DeliveryInboxSummaryRequest } from "src/components/ec010.types.modulocker.com.br/ews033/delivery-inbox/delivery-inbox-summary.interface";

/**
 * Criações de encomenda do dispositivo cuja sincronização esgotou, e a ação
 * de religá-las ou encerrá-las. O dado é do ews033; quem consulta não lê o banco dele.
 */
@Injectable()
export class BusDeliveryInboxService {

    private readonly logger = new Logger(BusDeliveryInboxService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async listExhausted(request: DeliveryInboxExhaustedListRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_deliveryInboxExhaustedList,
            request,
            'Falha ao listar as criações de encomenda com sincronização esgotada',
        );
    }

    async retrigger(request: DeliveryInboxRetriggerRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_deliveryInboxRetrigger,
            request,
            'Falha ao religar a sincronização das criações de encomenda',
        );
    }

    async discard(request: DeliveryInboxRetriggerRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_deliveryInboxDiscard,
            request,
            'Falha ao encerrar as criações de encomenda',
        );
    }

    async timeline(request: SyncTimelineRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_deliveryInboxTimeline,
            request,
            'Falha ao consultar a linha do tempo da criação de encomenda',
        );
    }

    async summary(request: DeliveryInboxSummaryRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_deliveryInboxSummary,
            request,
            'Falha ao consultar o resumo das falhas na criação de encomendas',
        );
    }

    private async call(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        const response: MessageBusResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send({ cmd }, payload).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
