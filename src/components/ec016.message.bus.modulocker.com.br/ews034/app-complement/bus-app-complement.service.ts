import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppComplementStandardRequest } from "./app-complement.interface";

/** Os tipos de complemento do condominio, para a tela de cadastro do app. */
@Injectable()
export class Bus034AppComplementService {

    private readonly logger = new Logger(Bus034AppComplementService.name);

    private static readonly timeoutMs: number = 15_000;

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy,
    ) { }

    async standardOf(request: AppComplementStandardRequest): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews034_appComplementStandard }, request)
                    .pipe(timeout(Bus034AppComplementService.timeoutMs))
            );

        } catch (error) {

            const errorMsg = 'Falha ao buscar os complementos do condominio no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
