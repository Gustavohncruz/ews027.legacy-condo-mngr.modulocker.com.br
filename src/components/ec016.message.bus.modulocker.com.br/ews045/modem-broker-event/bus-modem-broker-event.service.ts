import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { ModemBrokerEventWriteRequestInterface } from "./modem-broker-event.interface";

/**
 * Evento de conexao do modem no broker, do ews033 para o ews045.
 *
 * Nao lanca: o evento que falhar aqui o ews045 recupera na conferencia
 * periodica das sessoes, com o horario estimado.
 */
@Injectable()
export class BusModemBrokerEventService {

    private readonly logger = new Logger(BusModemBrokerEventService.name);

    constructor(
        @Inject(MessageBusClients.busEws045Client)
        private readonly client: ClientProxy
    ) { }

    async writeEvent(data: ModemBrokerEventWriteRequestInterface): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews045_modemBrokerEventWrite },
                    data
                ).pipe(timeout(10000)),
                { defaultValue: undefined }
            );

        } catch (error) {

            const errorMsg = 'Falha ao gravar o evento de conexao do modem';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
