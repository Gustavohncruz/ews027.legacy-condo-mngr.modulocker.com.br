import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { DeliveryCreateFailuresRequest } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-create-failures.interface";

/**
 * Falhas registradas pelo ews006 ao criar encomendas, com a indicação de
 * quais não se resolvem por nova tentativa.
 */
@Injectable()
export class BusDeliveryCreateFailuresService {

    private readonly logger = new Logger(BusDeliveryCreateFailuresService.name);

    constructor(
        @Inject(MessageBusClients.busEws006Client)
        private readonly client: ClientProxy
    ) { }

    async list(request: DeliveryCreateFailuresRequest): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews006_deliveryCreateFailures,
            request,
            'Falha ao consultar as falhas de criação de encomenda no ews006',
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
