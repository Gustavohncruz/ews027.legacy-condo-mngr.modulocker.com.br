import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { LegacyDeviceImportRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews008/legacy-import/legacy-device-import.interface";

/**
 * @description Importa um Modulocker legado no ews008 —
 * PROPOSTA-IMPORTACAO-LEGADO §6.3 (T5).
 *
 * O payload **não** carrega `templateCode`: leva a geometria em
 * `modules[].boxes[]` e o ews008 deriva o template por fingerprint,
 * reaproveitando o que já existir (§1.6.5/§1.6.7). Derivação, criação do device
 * e configuração de box rodam na mesma transação do lado do ews008.
 */
@Injectable()
export class BusDeviceImportService {

    private readonly logger = new Logger(BusDeviceImportService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy,
    ) { }

    /**
     * Timeout largo: um armário de produção pode ter dezenas de boxes e a
     * derivação do template roda dentro da transação de criação do device.
     */
    async importDevice(request: LegacyDeviceImportRequestInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceImportLegacy },
                    request
                ).pipe(timeout(60000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao importar o Modulocker legado no ews008';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}
