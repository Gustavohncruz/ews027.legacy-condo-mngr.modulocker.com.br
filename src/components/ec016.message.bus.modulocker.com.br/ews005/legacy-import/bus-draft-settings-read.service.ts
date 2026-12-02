import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { LegacyDraftSettingsReadItemInterface } from "src/components/ec010.types.modulocker.com.br/ews005/legacy-import/legacy-draft-settings-read.interface";

/**
 * @description Lê os draft-settings gravados no ews005, por serial legado —
 * PROPOSTA-IMPORTACAO-LEGADO §6.2 (T15).
 *
 * **Leitura de banco, não do device.** Os patterns existentes
 * `update-ml-draftsettings` e `read-ml-draftsettings` disparam ação Atrio contra
 * o Modulocker físico e falham com o armário offline — inadequados para uma
 * análise em lote. Este lê `tbl_010_draft_settings` direto, via
 * `mlLegacy.mlSerialNumber`.
 *
 * O ews005 escuta a queue genérica `modulocker_message_bus` — nenhuma queue
 * nova, no mesmo molde de `BusPlatformMigrationDispatchService`.
 */
@Injectable()
export class BusDraftSettingsReadService {

    private readonly logger = new Logger(BusDraftSettingsReadService.name);

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) { }

    /**
     * Serial sem `tbl_010_draft_settings` simplesmente não vem na resposta — é o
     * caso do `SettingDraftMissing` (Warning, §5.4), não um erro.
     */
    async findBySerials(serialNumbers: string[]): Promise<LegacyDraftSettingsReadItemInterface[]> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews005_draftSettingsReadBySerials },
                    { serialNumbers }
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response ?? [];

        } catch (error) {

            const errorMsg = 'Falha ao ler os draft-settings por serial no ews005';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
