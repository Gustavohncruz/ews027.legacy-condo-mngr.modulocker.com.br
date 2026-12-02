import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ModemResetPulseDoneWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-reset-pulse.interface";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";

/** Fim do pulso de reset do modem, que o ews045 grava como o ultimo pulso do aparelho. */
@Injectable()
export class BusModemResetPulseService {

    private readonly logger = new Logger(BusModemResetPulseService.name);

    constructor(
        @Inject(MessageBusClients.busEws045Client)
        private readonly client: ClientProxy
    ) { }

    async writeResetPulseDone(data: ModemResetPulseDoneWriteRequestInterface): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews045_modemResetPulseWrite },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

        } catch (error) {

            const errorMsg = 'Falha ao gravar o fim do pulso de reset do modem';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
