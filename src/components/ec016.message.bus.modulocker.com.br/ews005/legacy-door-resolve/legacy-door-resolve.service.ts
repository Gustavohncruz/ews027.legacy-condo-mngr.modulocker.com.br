import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    LegacyDoorResolveRequestInterface,
    LegacyDoorResolveResponseInterface,
} from "./types/legacy-door-resolve.interface";

/**
 * @description Manda o ews005 resolver a porta aberta de um Modulocker Condo
 * LEGADO — concluir ou cancelar a entrega.
 *
 * Do outro lado vira a action 3 do app antigo, entregue pelo proxy
 * `ml.legacy.<serial>` — RPC sincrono com o device, que espera ate 120 s.
 *
 * **Sem resposta e `ok: false`, e nao excecao**: quem chama precisa distinguir
 * "o equipamento recusou" de "nao consegui falar com ele" para nao gravar um
 * estado que a porta nao executou.
 */
@Injectable()
export class BusLegacyDoorResolveService {

    private readonly logger = new Logger(BusLegacyDoorResolveService.name);

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) { }

    async resolve(
        data: LegacyDoorResolveRequestInterface,
    ): Promise<LegacyDoorResolveResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews005_legacyDoorResolve },
                    data,
                ).pipe(timeout(130000)),
                { defaultValue: undefined },
            );

            return response ?? { ok: false, message: 'Sem resposta do ews005' };

        } catch (error) {

            const message = error instanceof Error ? error.message : String(error);

            this.logger.error(`Falha ao resolver a porta de ${data?.serialNumber} -> ${message}`);

            return { ok: false, message };
        }
    }
}
