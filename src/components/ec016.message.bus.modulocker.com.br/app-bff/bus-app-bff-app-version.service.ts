import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import { AppBffAppVersionReadRequest } from "./types/app-bff-read.interface";
import { APP_BFF_READ_TIMEOUT_MS } from "./app-bff.const";

/**
 * A versao publicada nas lojas, na plataforma nova.
 *
 * Quem responde e o ews023, que ja e o dono do release do app: plataforma,
 * numero do build e estado de publicacao sao dele, e a pipeline os grava a cada
 * subida. O `MLPARAME` do legado guarda a mesma informacao digitada a mao.
 */
@Injectable()
export class BusAppBffAppVersionService {

    private readonly logger = new Logger(BusAppBffAppVersionService.name);

    constructor(
        @Inject(MessageBusClients.busEws023Client)
        private readonly client: ClientProxy
    ) { }

    async readAppVersion(
        request: AppBffAppVersionReadRequest,
    ): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews023_appBffAppVersionRead }, request)
                    .pipe(timeout(APP_BFF_READ_TIMEOUT_MS))
            );

        } catch (error) {

            const errorMsg = 'Falha ao ler a versao publicada do app';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
