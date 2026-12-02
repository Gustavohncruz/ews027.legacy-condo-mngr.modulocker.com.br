import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { AcceptableCodes, MessageBusResponse } from "../../message-bus-response.interface";
import { InstalledModulocker, InstalledParkResult } from "./installed-park.interface";

/**
 * @brief Conjunto de modulockers com instalação ativa, mantido em memória.
 *
 * Todo serviço que precisa saber "este device entra no polling / nos KPIs?"
 * consome daqui, para que a regra tenha uma implementação só — a do ews034.
 */
@Injectable()
export class Bus034InstalledParkService {

    private readonly logger = new Logger(Bus034InstalledParkService.name);

    /** Janela de reuso do conjunto: o cadastro muda em escala de dias. */
    private static readonly ttlMs: number = 5 * 60_000;

    private serials?: Set<string>;
    private modulockers?: Map<string, InstalledModulocker>;
    private inactiveSerials?: Set<string>;
    private carregadoEm: number = 0;

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy,
    ) {}

    /**
     * @brief Seriais com instalação ativa.
     *
     * @returns o conjunto, ou `undefined` enquanto nenhuma resposta boa tiver
     * chegado desde o boot. O chamador **precisa** tratar o `undefined` como
     * "não sei", nunca como parque vazio: com o recorte fechado, confundir os
     * dois apagaria o parque inteiro na primeira indisponibilidade do ews034.
     */
    async getInstalledSerials(): Promise<Set<string> | undefined> {

        await this.carrega();

        return this.serials;
    }

    /**
     * @brief Os modulockers com instalação ativa, pelo serial, com os
     * identificadores do cadastro do ews034.
     *
     * Mesmo recorte e mesmo cache de {@link getInstalledSerials}, e a mesma
     * regra: `undefined` é "não sei", nunca parque vazio. Também é `undefined`
     * quando o ews034 ainda responde só `serials`.
     */
    async getInstalledModulockers(): Promise<Map<string, InstalledModulocker> | undefined> {

        await this.carrega();

        return this.modulockers;
    }

    /**
     * @brief Seriais dos modulockers inativados no cadastro do ews034.
     *
     * Mesmo cache de {@link getInstalledSerials}, e a mesma regra: `undefined`
     * é "não sei" — nenhuma resposta boa ainda, ou um ews034 que ainda não
     * informa os inativos — e não autoriza tirar ninguém de lista nenhuma.
     */
    async getInactiveSerials(): Promise<Set<string> | undefined> {

        await this.carrega();

        return this.inactiveSerials;
    }

    private async carrega(): Promise<void> {

        if (this.serials && Date.now() - this.carregadoEm < Bus034InstalledParkService.ttlMs)
            return;

        try {

            const response: MessageBusResponse = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_modulockerInstalled },
                    {},
                ).pipe(timeout(30000))
            );

            if (!AcceptableCodes.includes(response?.code))
                throw new Error(response?.message ?? 'resposta sem código de sucesso');

            const payload = response.payload as InstalledParkResult;

            // Conjunto vazio é indistinguível de cadastro ainda não sincronizado,
            // e o preço do engano é o parque inteiro sumir. Mantém-se o último
            // conjunto bom e o problema aparece no log, não no dashboard.
            if (!Array.isArray(payload?.serials) || payload.serials.length === 0)
                throw new Error('lista de instalados vazia');

            this.serials = new Set(payload.serials);
            this.modulockers = Array.isArray(payload.modulockers)
                ? new Map(payload.modulockers.map((modulocker) => [modulocker.serialNumber, modulocker]))
                : undefined;
            this.inactiveSerials = Array.isArray(payload.inactiveSerials)
                ? new Set(payload.inactiveSerials)
                : undefined;
            this.carregadoEm = Date.now();

        } catch (error) {

            this.logger.warn(
                `Falha ao carregar o parque instalado do ews034: ${error?.message}` +
                `${this.serials ? ' — mantendo o último conjunto conhecido' : ''}`,
            );
        }
    }
}
