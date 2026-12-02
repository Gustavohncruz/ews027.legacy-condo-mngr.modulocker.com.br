import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MlswKeepaliveWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-keepalive.interface";

/**
 * Keepalive do MLSW (RP5), a cada 60 s. O device não tem fila nem retry para
 * ele: keepalive atrasado não vale nada, vale o próximo.
 *
 * Timeout de 10 s: um tick que demora mais que isso já foi vencido pelo
 * seguinte.
 */
@Injectable()
export class BusMlswKeepaliveService {

    private readonly logger = new Logger(BusMlswKeepaliveService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    async writeKeepalive(data: MlswKeepaliveWriteRequestInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_mlswKeepaliveWrite },
                    data
                ).pipe(timeout(10000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao gravar keepalive do MLSW';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
