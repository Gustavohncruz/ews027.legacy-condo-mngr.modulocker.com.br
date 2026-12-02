import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    LegacyPurgeBoxRequestInterface,
    LegacyPurgeBoxResponseInterface,
} from "./types/legacy-purge-box.interface";

/**
 * @description Manda o ews005 esvaziar uma caixa de um Modulocker Condo LEGADO.
 *
 * Do outro lado vira o comando 7 do app antigo, entregue pelo proxy
 * `ml.legacy.<serial>` — RPC sincrono com o device, que espera ate' 120 s. Por
 * isso o timeout do bus e' maior (130 s), como no canal de APK.
 *
 * **Sem resposta e' `ok: false`, e nao excecao**: quem chama precisa distinguir
 * "o equipamento recusou" de "nao consegui falar com ele" para nao gravar um
 * cancelamento que a porta nao executou.
 */
@Injectable()
export class BusLegacyPurgeBoxService {

    private readonly logger = new Logger(BusLegacyPurgeBoxService.name);

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) { }

    async purgeBox(data: LegacyPurgeBoxRequestInterface): Promise<LegacyPurgeBoxResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews005_legacyPurgeBox },
                    data
                ).pipe(timeout(130000)),
                { defaultValue: undefined }
            );

            return response ?? { ok: false, message: 'Sem resposta do ews005' };

        } catch (error) {

            const message = error instanceof Error ? error.message : String(error);

            this.logger.error(`Falha ao esvaziar a caixa ${data?.box} de ${data?.serialNumber} -> ${message}`);

            return { ok: false, message };
        }
    }
}
