import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import {
    AppActivationCheckRequest,
    AppActivationResendRequest,
    AppActivationStartRequest,
} from "./app-activation.interface";

/**
 * O cadastro do morador pelo QRCode, no legado.
 *
 * Devolve a resposta do barramento inteira: quem chama precisa dos codigos.
 * `NotFound` e codigo desconhecido e `RequestTimeout` e codigo vencido — o app
 * mostra telas diferentes para os dois, e colapsar em erro generico tiraria do
 * morador a opcao de reenviar.
 */
@Injectable()
export class BusDelphiAppActivationService {

    private readonly logger = new Logger(BusDelphiAppActivationService.name);

    private static readonly timeoutMs: number = 20_000;

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy,
    ) { }

    /** Cria ou reaproveita o usuario pendente e pede o envio do codigo. */
    async start(request: AppActivationStartRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews027_appActivationStart, request,
            'Falha ao iniciar a ativacao do app no ews027');
    }

    /** Confere o codigo apresentado e devolve o usuario. */
    async check(request: AppActivationCheckRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews027_appActivationCheck, request,
            'Falha ao conferir o codigo de ativacao no ews027');
    }

    /** Reenvia o codigo para quem ja tem cadastro. */
    async resend(request: AppActivationResendRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews027_appActivationResend, request,
            'Falha ao reenviar o codigo de ativacao no ews027');
    }

    private async send(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, payload)
                    .pipe(timeout(BusDelphiAppActivationService.timeoutMs))
            );

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
