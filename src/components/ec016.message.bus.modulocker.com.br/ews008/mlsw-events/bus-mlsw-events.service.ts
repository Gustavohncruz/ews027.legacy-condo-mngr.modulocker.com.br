import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MlswEventsWriteRequestInterface, MlswEventsWriteResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-event.interface";

/**
 * Eventos do MLSW (RP1): o ews033 recebe o `mlsw-events-write` do device e
 * entrega ao ews008 por aqui.
 *
 * Timeout de 15 s: o device corta a chamada em 30 s (CONTRATO_MLSW §1.6), então
 * o salto interno precisa terminar antes disso para o ews033 conseguir
 * responder. Falha é relançada — o device tem fila persistente e reenvia.
 */
@Injectable()
export class BusMlswEventsService {

    private readonly logger = new Logger(BusMlswEventsService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    async writeEvents(data: MlswEventsWriteRequestInterface): Promise<MlswEventsWriteResultInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_mlswEventsWrite },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao gravar eventos do MLSW';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
