import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import {
    ResidentOutboxFailedListRequest,
    ResidentOutboxRetriggerRequest,
} from "src/components/ec010.types.modulocker.com.br/ews033/resident-outbox/resident-outbox-failed.interface";
import { SyncTimelineRequest } from "src/components/ec010.types.modulocker.com.br/ews033/sync-timeline/sync-timeline.interface";

/**
 * Envios de destinatário ao dispositivo que não se completaram, o religar
 * e o cancelar deles e a linha do tempo de cada um. O dado é do ews033.
 */
@Injectable()
export class BusResidentOutboxService {

    private readonly logger = new Logger(BusResidentOutboxService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async listFailed(request: ResidentOutboxFailedListRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_residentOutboxFailedList,
            request,
            'Falha ao listar os envios de destinatário com falha',
        );
    }

    async retrigger(request: ResidentOutboxRetriggerRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_residentOutboxRetrigger,
            request,
            'Falha ao religar os envios de destinatário',
        );
    }

    async cancel(request: ResidentOutboxRetriggerRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_residentOutboxCancel,
            request,
            'Falha ao cancelar os envios de destinatário',
        );
    }

    async timeline(request: SyncTimelineRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_residentOutboxTimeline,
            request,
            'Falha ao consultar a linha do tempo do envio de destinatário',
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
