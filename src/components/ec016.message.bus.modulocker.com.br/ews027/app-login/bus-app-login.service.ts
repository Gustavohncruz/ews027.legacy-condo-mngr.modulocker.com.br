import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppLoginRequest, AppRenewGuidRequest } from "./app-login.interface";

/**
 * O `login_mobile` e a chave de dados do morador, no legado.
 *
 * Devolve a resposta inteira porque credencial recusada e codigo vencido levam
 * o app a caminhos diferentes: `NotFound` vira 401 e reautenticacao,
 * `RequestTimeout` vira 408 e a tela oferece reenviar o codigo.
 */
@Injectable()
export class BusDelphiAppLoginService {

    private readonly logger = new Logger(BusDelphiAppLoginService.name);

    private static readonly timeoutMs: number = 15_000;

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy,
    ) { }

    async login(request: AppLoginRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews027_appLogin, request,
            'Falha ao autenticar o app no ews027');
    }

    /** Sorteia um GUID novo para o morador. No legado a chave rotaciona. */
    async renewGuid(idUsuario: number): Promise<MessageBusResponse> {

        const request: AppRenewGuidRequest = { idUsuario };

        return this.send(MessageBusServicesName.ews027_appRenewGuid, request,
            'Falha ao renovar a chave de dados no ews027');
    }

    private async send(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, payload)
                    .pipe(timeout(BusDelphiAppLoginService.timeoutMs))
            );

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
