import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppEnsureGuidRequest, AppLoginRequest, AppRenewGuidRequest } from "./app-login.interface";

/**
 * O `login_mobile` e a chave de dados do morador, na plataforma nova.
 *
 * Devolve a resposta do barramento inteira. `NotFound` aqui e credencial
 * recusada e `RequestTimeout` e codigo de ativacao vencido — o app trata os
 * dois de forma diferente, e o segundo tem tela de reenvio.
 */
@Injectable()
export class Bus034AppLoginService {

    private readonly logger = new Logger(Bus034AppLoginService.name);

    private static readonly timeoutMs: number = 15_000;

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy,
    ) { }

    async login(request: AppLoginRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews034_appLogin, request,
            'Falha ao autenticar o morador no ews034');
    }

    /** Emite a chave de dados na primeira vez; depois so devolve a mesma. */
    async ensureGuid(request: AppEnsureGuidRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews034_appEnsureGuid, request,
            'Falha ao emitir a chave de dados do morador no ews034');
    }

    /** Sorteia a chave nova do morador, nos dois lados. */
    async renewGuid(request: AppRenewGuidRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews034_appRenewGuid, request,
            'Falha ao renovar a chave de dados do morador no ews034');
    }

    private async send(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, payload)
                    .pipe(timeout(Bus034AppLoginService.timeoutMs))
            );

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
