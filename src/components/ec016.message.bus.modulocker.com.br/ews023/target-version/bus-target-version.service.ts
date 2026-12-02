import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { TargetVersionEntry, TargetVersionRequest, TargetVersionResult } from "./target-version.interface";

/**
 * Versão alvo publicada por tipo de device.
 *
 * O alvo muda em escala de dias, então a resposta fica em cache curto. Falha da
 * consulta devolve `undefined` — "não sei" —, e não uma lista vazia, que o
 * chamador leria como "nenhuma versão publicada" e marcaria o parque inteiro
 * como atualizado.
 */
@Injectable()
export class Bus023TargetVersionService {

    private static readonly ttlMs = 5 * 60 * 1000;

    private readonly logger = new Logger(Bus023TargetVersionService.name);

    private entries?: TargetVersionEntry[];
    private carregadoEm = 0;

    constructor(
        @Inject(MessageBusClients.busEws023Client)
        private readonly client: ClientProxy
    ) { }

    async getTargetVersions(request: TargetVersionRequest = {}): Promise<TargetVersionEntry[] | undefined> {

        if (this.entries && Date.now() - this.carregadoEm < Bus023TargetVersionService.ttlMs)
            return this.entries;

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews023_targetVersion },
                    request
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            if (response?.code !== MessageBusResponseCode.Ok) {
                this.logger.warn(`Versao alvo indisponivel: ${response?.message}`);
                return this.entries;
            }

            const payload = response.payload as TargetVersionResult | undefined;
            const items = payload?.items ?? [];

            if (!items.length) return this.entries;

            this.entries = items;
            this.carregadoEm = Date.now();

            return this.entries;

        } catch (error) {

            this.logger.error(`Falha ao consultar a versao alvo -> ${JSON.stringify(error)}`);
            return this.entries;
        }
    }
}
