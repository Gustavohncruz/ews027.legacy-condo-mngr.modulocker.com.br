import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ModemTelemetryWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-telemetry.interface";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";

/**
 * Telemetria do modem. Timeout maior que o do keepalive porque a amostra e'
 * gravada em tabela historica, e nao apenas em cache.
 */
@Injectable()
export class BusModemTelemetryService {

    private readonly logger = new Logger(BusModemTelemetryService.name);

    constructor(
        @Inject(MessageBusClients.busEws045Client)
        private readonly client: ClientProxy
    ) { }

    async writeTelemetry(data: ModemTelemetryWriteRequestInterface): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews045_modemTelemetryWrite },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

        } catch (error) {

            const errorMsg = 'Falha ao gravar telemetria do modem';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
