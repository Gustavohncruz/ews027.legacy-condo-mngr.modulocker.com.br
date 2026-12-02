import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppComplementStandardRequest } from "./app-complement.interface";
import { APP_BFF_READ_TIMEOUT_MS } from "../../app-bff/app-bff.const";

/**
 * Os complementos de endereco que a tela de cadastro oferece, no legado.
 *
 * Leitura na frente do morador esperando, entao vale o teto das leituras do app
 * e nao o dos comandos: o transporte dos dois apps corta em 15 segundos.
 */
@Injectable()
export class BusDelphiAppComplementService {

    private readonly logger = new Logger(BusDelphiAppComplementService.name);

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy,
    ) { }

    async readStandard(idMcm: number): Promise<MessageBusResponse> {

        const request: AppComplementStandardRequest = { idMcm };

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews027_appComplementStandard }, request)
                    .pipe(timeout(APP_BFF_READ_TIMEOUT_MS))
            );

        } catch (error) {

            const errorMsg = 'Falha ao ler os complementos de endereco no ews027';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);

            throw new Error(errorMsg);
        }
    }
}
