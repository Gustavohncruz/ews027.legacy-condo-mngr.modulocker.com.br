import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    LegacyHardwareInventoryWriteRequestInterface,
    LegacyHardwareInventoryWriteResponseInterface,
} from "./types/legacy-hardware-inventory.interface";

/**
 * @description Encaminha ao ews008 o inventario de hardware legado recebido do
 * device (bridges/drivers do barramento). Consumido pelo ews033 (M16); o
 * provisionamento em si e' o handler do ews008 (M17).
 */
@Injectable()
export class BusLegacyHardwareInventoryService {

    private readonly logger = new Logger(BusLegacyHardwareInventoryService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy,
    ) { }

    async write(data: LegacyHardwareInventoryWriteRequestInterface): Promise<LegacyHardwareInventoryWriteResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_legacyHardwareInventoryWrite },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            return response ?? { ok: false, message: 'Sem resposta do ews008' };

        } catch (error) {

            const errorMsg = 'Falha ao gravar o inventario de hardware legado no ews008';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { ok: false, message: errorMsg };
        }
    }
}
