import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { LegacyLocalSettingsImportRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews033/legacy-import/legacy-local-settings-import.interface";

/**
 * @description Importa as configurações do local no ews033 —
 * PROPOSTA-IMPORTACAO-LEGADO §6.3 (T13).
 *
 * Grava `tbl_001_local_settings` (§2.7a) e a união das chaves de escopo device
 * em `tbl_002_modulocker_info.settings` (§2.7b), preservando o
 * `draftSettingCode` quando existir. Nenhuma chave é descartada em silêncio: a
 * que não tem campo tipado vai as-is (R9).
 */
@Injectable()
export class BusLocalSettingsImportService {

    private readonly logger = new Logger(BusLocalSettingsImportService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy,
    ) { }

    async importLocalSettings(request: LegacyLocalSettingsImportRequestInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_localSettingsImportLegacy },
                    request
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao importar as configurações do local no ews033';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}
