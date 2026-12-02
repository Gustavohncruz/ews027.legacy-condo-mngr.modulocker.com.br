import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { ModemBrokerSessionsRequestInterface } from "./modem-broker-sessions.interface";

/**
 * As sessoes abertas no broker para os modems pedidos, do ews045 para o ews033.
 *
 * Resposta de erro significa "nao sei", e nao "desconectado": quem chama nao
 * pode fechar sessao com base nela.
 */
@Injectable()
export class BusModemBrokerSessionsService {

    private readonly logger = new Logger(BusModemBrokerSessionsService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async sessions(request: ModemBrokerSessionsRequestInterface): Promise<MessageBusResponse> {

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_modemBrokerSessions },
                    request
                ).pipe(timeout(20000)),
                { defaultValue: undefined }
            );

            return {
                code: result?.code ?? MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            };

        } catch (error) {

            const errorMsg = 'Falha ao consultar as sessoes dos modems no broker';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
