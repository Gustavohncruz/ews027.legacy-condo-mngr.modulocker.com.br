import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { LegacyCondoDeliveryImportRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews006/legacy-import/legacy-delivery-import.interface";

/**
 * @description Importa uma encomenda histórica no ews006 —
 * PROPOSTA-IMPORTACAO-LEGADO §6.3 (T7).
 *
 * **R7: encomenda histórica não passa pela FSM.** O ews006 grava por
 * repositório, com o `transactionState`/`fsmState`/`boxState` já resolvidos e os
 * steps já derivados da trilha `MLLOGTRANSACAO` (§5.6) — sem `addStep`, sem
 * evento, sem catcher.
 *
 * Distinto de `BusLegacyDeliveryImportService`
 * (`ews006/legacy-delivery-import`), que é o contrato da migração de plataforma
 * (M01, `bus-ews006-legacy-delivery-import`): outro programa, outro payload.
 */
@Injectable()
export class BusDeliveryImportService {

    private readonly logger = new Logger(BusDeliveryImportService.name);

    constructor(
        @Inject(MessageBusClients.busEws006Client)
        private readonly client: ClientProxy,
    ) { }

    async importDelivery(request: LegacyCondoDeliveryImportRequestInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews006_deliveryImportLegacy },
                    request
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao importar a encomenda legada no ews006';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}
