import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { DraftSettingLegacyUpdateResult, DraftSettingsLegacy } from "src/components/ec010.types.modulocker.com.br/draft-settings/draft-settings";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";

/**
 * Leitura das configurações **do próprio Modulocker**, via `read-ml-draftsettings`.
 *
 * ### Por que este service existe
 *
 * O `handleGetSettings` do `ews005` (`draft-settings.controller.ts`) responde a
 * `readFromLegacy` e faz **só leitura**: chama `requestReadDraftSettings` no
 * device e devolve o que ele tem gravado. É o caminho correto para quem precisa
 * saber a configuração real de um armário.
 *
 * Só que **nenhum cliente publicava nesse pattern**. O método `read()` do
 * `BusLegacyDraftsettings` — o nome mais óbvio para procurar — publica em
 * `updateOnLegay`, e o handler correspondente chama
 * **`requestWriteDraftSettings`**: ele *escreve* no armário físico. Quem
 * quisesse ler pelo cliente existente acabaria gravando.
 *
 * ### Por que a leitura é por serial, e não em lote
 *
 * Cada chamada é ida e volta **MQTT com o equipamento**, não um `SELECT`: a
 * latência é de rede e um armário desligado simplesmente não responde. Manter a
 * granularidade de um serial por chamada é o que permite ao chamador saber
 * **quais** armários faltaram — que é exatamente o insumo da fase
 * `WaitingDevice` da importação de legado (§2.6.1): armário offline não é erro,
 * a análise pausa e retoma pelos seriais pendentes.
 *
 * Um pattern em lote esconderia essa informação atrás de uma resposta só.
 */
@Injectable()
export class BusDraftSettingsService {

    private readonly logger = new Logger(BusDraftSettingsService.name);

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) { }

    /**
     * Lê as configurações gravadas no Modulocker.
     *
     * **Não escreve nada.** O handler do `ews005` só consulta o device.
     *
     * Devolve `undefined` quando o armário não responde — offline, sem rede, ou
     * fora do prazo. Isso **não é erro**: é a condição que leva a importação a
     * `WaitingDevice`, e tratá-la como exceção faria a análise falhar onde
     * deveria pausar. Falha de transporte, essa sim, propaga.
     *
     * O timeout é maior que o dos demais clientes porque a resposta depende do
     * equipamento acordar e responder, não de uma query.
     */
    async read(serialNumber: string): Promise<DraftSettingsLegacy | undefined> {

        try {

            const payload: DraftSettingsLegacy = { serialNumber };

            const response: DraftSettingLegacyUpdateResult = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.readFromLegacy },
                    payload,
                ).pipe(timeout(30000)),
                { defaultValue: undefined },
            );

            // O handler devolve 200 com os dados, ou 400 com a mensagem do
            // device. 400 aqui significa "não consegui falar com o armário" —
            // o chamador decide se isso é pendência ou pausa.
            if (response?.status !== 200) {
                this.logger.warn(
                    `Modulocker ${serialNumber} não devolveu configuração -> ${response?.message ?? 'sem resposta'}`,
                );

                return undefined;
            }

            return { serialNumber, settings: response.data };

        } catch (error) {

            const errorMsg = `Falha ao ler as configurações do Modulocker ${serialNumber}`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Lê vários seriais, preservando quem não respondeu.
     *
     * Devolve `read` com o que veio e `pending` com os seriais que ficaram sem
     * resposta — a lista que a fase `WaitingDevice` precisa para dizer ao
     * operador **qual armário religar**.
     *
     * As leituras são sequenciais de propósito: são ações contra equipamento
     * físico, e disparar N em paralelo transformaria uma análise em rajada de
     * comandos no parque.
     */
    async readMany(serialNumbers: string[]): Promise<{
        read: DraftSettingsLegacy[];
        pending: string[];
    }> {

        const read: DraftSettingsLegacy[] = [];
        const pending: string[] = [];

        for (const serialNumber of serialNumbers) {
            const settings = await this.read(serialNumber);

            if (settings) read.push(settings);
            else pending.push(serialNumber);
        }

        return { read, pending };
    }
}
