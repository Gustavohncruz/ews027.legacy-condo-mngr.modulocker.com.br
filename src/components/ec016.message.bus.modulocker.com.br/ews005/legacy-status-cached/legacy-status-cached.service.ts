import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    LegacyStatusCachedItemInterface,
    LegacyStatusCachedRequestInterface,
} from "./types/legacy-status-cached.interface";

/**
 * @description Le do ews005 o ultimo status em cache de varios Modulockers
 * Condo LEGADOS, sem ir aos equipamentos.
 *
 * E' leitura de Redis do outro lado, e nao ida e volta com o device: por isso
 * o lote e o timeout curto.
 *
 * Falha de transporte vira **lista vazia**, e nao excecao: quem chama trata a
 * ausencia de cache como "sem leitura", e nao inventa numero.
 */
@Injectable()
export class BusLegacyStatusCachedService {

    private readonly logger = new Logger(BusLegacyStatusCachedService.name);

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) { }

    async read(serialNumbers: string[]): Promise<LegacyStatusCachedItemInterface[]> {

        if (!serialNumbers?.length) return [];

        try {

            const data: LegacyStatusCachedRequestInterface = { serialNumbers };

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews005_legacyStatusCached },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return Array.isArray(response) ? response : [];

        } catch (error) {

            const message = error instanceof Error ? error.message : String(error);

            this.logger.error(`Falha ao ler o status em cache de ${serialNumbers.length} Modulocker(s) -> ${message}`);

            return [];
        }
    }
}
