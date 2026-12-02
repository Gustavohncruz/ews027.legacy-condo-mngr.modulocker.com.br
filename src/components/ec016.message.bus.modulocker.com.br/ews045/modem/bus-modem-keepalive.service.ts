import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ModemKeepaliveWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-keepalive.interface";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";

/**
 * Keepalive do modem, a cada 60 s. Timeout de 10 s: um tick que demora mais que
 * isso ja foi vencido pelo seguinte.
 */
@Injectable()
export class BusModemKeepaliveService {

    private readonly logger = new Logger(BusModemKeepaliveService.name);

    constructor(
        @Inject(MessageBusClients.busEws045Client)
        private readonly client: ClientProxy
    ) { }

    async writeKeepalive(data: ModemKeepaliveWriteRequestInterface): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews045_modemKeepaliveWrite },
                    data
                ).pipe(timeout(10000)),
                { defaultValue: undefined }
            );

        } catch (error) {

            const errorMsg = 'Falha ao gravar keepalive do modem';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
