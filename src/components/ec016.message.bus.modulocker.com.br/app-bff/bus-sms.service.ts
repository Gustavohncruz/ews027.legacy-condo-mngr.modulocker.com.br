import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import { SmsActivationTokenRequest } from "./types/sms.interface";

/**
 * O SMS de ativacao do app, pelo ews003.
 *
 * `busWppClient` e a fila do ews003 — o nome e historico, e os canais de FCM e
 * de enroll deste componente ja o usam.
 */
@Injectable()
export class BusSmsService {

    private readonly logger = new Logger(BusSmsService.name);

    /**
     * Quinze segundos. O ews003 nao envia na chamada — ele grava o pedido e o
     * syncable esvazia a fila contra a Comtele —, entao o que se espera aqui e
     * so a gravacao; o prazo cobre indisponibilidade do barramento, nao a
     * operadora.
     */
    private static readonly TIMEOUT_MS = 15_000;

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) { }

    async sendActivationToken(request: SmsActivationTokenRequest): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews003_smsSendActivationToken }, request)
                    .pipe(timeout(BusSmsService.TIMEOUT_MS))
            );

        } catch (error) {

            const errorMsg = 'Falha ao pedir o envio do SMS de ativacao';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
