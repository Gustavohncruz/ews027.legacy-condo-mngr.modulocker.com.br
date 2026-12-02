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
 * O cadastro do morador pelo QRCode, na plataforma nova.
 *
 * Devolve a resposta do barramento inteira: quem chama precisa dos codigos.
 * `NotFound` e codigo desconhecido, e `RequestTimeout` e codigo vencido — o app
 * mostra telas diferentes para os dois, e colapsar em erro generico tiraria do
 * morador a opcao de reenviar.
 */
@Injectable()
export class Bus034AppActivationService {

    private readonly logger = new Logger(Bus034AppActivationService.name);

    private static readonly timeoutMs: number = 20_000;

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy,
    ) { }

    /** Gera o codigo e manda o ews003 enfileirar o SMS. */
    async start(request: AppActivationStartRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews034_appActivationStart, request,
            'Falha ao iniciar a ativacao do app no ews034');
    }

    /** Confere o codigo apresentado e devolve o pedido. */
    async check(request: AppActivationCheckRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews034_appActivationCheck, request,
            'Falha ao conferir o codigo de ativacao no ews034');
    }

    /** Reenvia o codigo para quem ja tem cadastro. */
    async resend(request: AppActivationResendRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews034_appActivationResend, request,
            'Falha ao reenviar o codigo de ativacao no ews034');
    }

    private async send(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, payload)
                    .pipe(timeout(Bus034AppActivationService.timeoutMs))
            );

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
