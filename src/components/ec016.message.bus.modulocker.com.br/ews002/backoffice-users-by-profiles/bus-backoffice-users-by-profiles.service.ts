import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { BackofficeUsersByProfilesRequestInterface } from "./backoffice-users-by-profiles.interface";

/**
 * Os usuarios do backoffice com algum dos perfis pedidos, para quem precisa
 * avisar uma equipe inteira (suporte, backoffice) e nao uma pessoa.
 */
@Injectable()
export class BusBackofficeUsersByProfilesService {

    private readonly logger = new Logger(BusBackofficeUsersByProfilesService.name);

    constructor(
        @Inject(MessageBusClients.busUserClient)
        private readonly client: ClientProxy
    ) { }

    async list(request: BackofficeUsersByProfilesRequestInterface): Promise<MessageBusResponse> {

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews002_backofficeUsersByProfiles },
                    request
                ).pipe(timeout(10000)),
                { defaultValue: undefined }
            );

            return {
                code: result?.code ?? MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            };

        } catch (error) {

            const errorMsg = 'Falha ao consultar os usuarios dos perfis';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
