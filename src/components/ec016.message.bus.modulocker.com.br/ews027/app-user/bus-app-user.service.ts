import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppUserSaveRequest } from "./app-user-save.interface";
import { AppUserPhoneChangeRequest } from "./app-user-phone-change.interface";

/**
 * A gravacao do morador vinda do app, no legado.
 *
 * A leitura correspondente continua no `ews027_appBffUserRead`, que ja existe:
 * o `GET /clientUserApp` e a raiz do contrato e serve muito mais tela do que o
 * cadastro, e nao ha por que duplica-lo aqui.
 */
@Injectable()
export class BusDelphiAppUserService {

    private readonly logger = new Logger(BusDelphiAppUserService.name);

    private static readonly timeoutMs: number = 20_000;

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy,
    ) { }

    async save(request: AppUserSaveRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews027_appUserSave, request,
            'Falha ao gravar o morador do app no ews027');
    }

    /** A troca do telefone do destinatario. Ver a nota na interface. */
    async changePhone(request: AppUserPhoneChangeRequest): Promise<MessageBusResponse> {

        return this.send(MessageBusServicesName.ews027_appUserPhoneChange, request,
            'Falha ao trocar o telefone do morador no ews027');
    }

    private async send(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, payload)
                    .pipe(timeout(BusDelphiAppUserService.timeoutMs))
            );

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
