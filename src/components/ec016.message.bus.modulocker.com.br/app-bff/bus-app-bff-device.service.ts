import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import { AppBffEmptyBoxesByCondoRequest } from "./types/app-bff-read.interface";
import { APP_BFF_READ_TIMEOUT_MS } from "./app-bff.const";

/**
 * Os equipamentos do app mobile, pelo ews008.
 *
 * A caixa e parte do modulocker, e o inventario dela vive aqui — quem diz se
 * esta ocupada e o ews006, e a composicao acontece do lado de la, nao no BFF.
 */
@Injectable()
export class BusAppBffDeviceService {

    private readonly logger = new Logger(BusAppBffDeviceService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    /** As caixas livres do condominio, caixa a caixa. */
    async emptyBoxes(request: AppBffEmptyBoxesByCondoRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews008_appBffEmptyBoxes,
            request,
            'ler as caixas livres',
        );
    }

    private async ask(
        cmd: string,
        request: unknown,
        oQue: string,
    ): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, request).pipe(timeout(APP_BFF_READ_TIMEOUT_MS)),
                { defaultValue: undefined },
            );

        } catch (error) {

            const message = `Falha ao ${oQue} na plataforma nova`;

            this.logger.error(`${message} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }
}
