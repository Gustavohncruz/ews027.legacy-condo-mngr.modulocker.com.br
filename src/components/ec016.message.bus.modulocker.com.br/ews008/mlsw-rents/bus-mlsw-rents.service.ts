import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MlswRentsWriteRequestInterface, MlswRentsWriteResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-rent.interface";

/**
 * Locações do MLSW (RP2): reserva e steps na mesma mensagem, escrita por upsert
 * no ews008. Uma reserva pode chegar já finalizada, com todos os steps de uma
 * vez, e reenvio nunca é erro (CONTRATO_MLSW §3.2 e §7.3).
 *
 * Timeout de 15 s, pela mesma razão do client de eventos.
 */
@Injectable()
export class BusMlswRentsService {

    private readonly logger = new Logger(BusMlswRentsService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    async writeRents(data: MlswRentsWriteRequestInterface): Promise<MlswRentsWriteResultInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_mlswRentsWrite },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao gravar locações do MLSW';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
