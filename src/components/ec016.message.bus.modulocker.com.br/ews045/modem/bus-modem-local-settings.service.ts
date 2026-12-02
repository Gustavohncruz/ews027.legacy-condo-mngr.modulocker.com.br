import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ModemLocalSettingsWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-local-settings.interface";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";

/**
 * Alteracao feita na pagina local do modem. Timeout igual ao da telemetria: o
 * ews045 grava cadastro e overrides do agente na mesma ida.
 */
@Injectable()
export class BusModemLocalSettingsService {

    private readonly logger = new Logger(BusModemLocalSettingsService.name);

    constructor(
        @Inject(MessageBusClients.busEws045Client)
        private readonly client: ClientProxy
    ) { }

    async writeLocalSettings(data: ModemLocalSettingsWriteRequestInterface): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews045_modemLocalSettingsWrite },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

        } catch (error) {

            const errorMsg = 'Falha ao gravar as settings locais do modem';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
