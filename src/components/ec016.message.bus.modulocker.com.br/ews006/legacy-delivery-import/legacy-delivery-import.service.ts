import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    LegacyDeliveryImportRequestInterface,
    LegacyDeliveryImportResponseInterface,
} from "./types/legacy-delivery-import.interface";

/**
 * @description FASE 2 — envia ao ews006 um lote de encomendas legadas para
 * importacao. Declarado na M01 (contrato completo); sem consumo na Fase 1.
 */
@Injectable()
export class BusLegacyDeliveryImportService {

    private readonly logger = new Logger(BusLegacyDeliveryImportService.name);

    constructor(
        @Inject(MessageBusClients.busEws006Client)
        private readonly client: ClientProxy,
    ) { }

    async importBatch(data: LegacyDeliveryImportRequestInterface): Promise<LegacyDeliveryImportResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews006_legacyDeliveryImport },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            return response ?? { imported: 0, failed: data.batch.length, failures: [] };

        } catch (error) {

            const errorMsg = 'Falha ao importar lote de encomendas legadas no ews006';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { imported: 0, failed: data.batch.length, failures: [] };
        }
    }
}
