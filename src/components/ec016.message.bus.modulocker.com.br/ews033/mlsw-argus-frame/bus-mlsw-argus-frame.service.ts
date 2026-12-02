import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { MlswArgusFrameReadRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-argus.interface";
import { MlswArgusFrameReadResponse } from "./types/mlsw-argus-frame-response.interface";

/**
 * Último frame de tela do Argus, lido do cache do ews033.
 *
 * O frame não é trace: o device o publica por MQTT, o ews033 guarda no Redis
 * com TTL curto e ele morre ali. Quem quer ver puxa — o ews008 chama esta
 * leitura quando o painel pede, em vez de o ews033 empurrar cada quadro adiante.
 *
 * Client próprio, e não mais um método no `mlsw-iot-caller`: lá todo método
 * publica um procedure e espera o equipamento responder, e aqui nada sai para o
 * broker. São falhas diferentes ("device fora do ar" contra "cache vazio") e
 * classes de timeout diferentes; juntar as duas coisas no mesmo client faria o
 * chamador ter de adivinhar qual das duas está lendo.
 *
 * Timeout de 5 s: é leitura de Redis, e o painel consulta a ~1 fps — esperar
 * mais que isso só acumula requisição por um quadro que já foi substituído.
 */
@Injectable()
export class BusMlswArgusFrameService {

    private readonly logger = new Logger(BusMlswArgusFrameService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async readFrame(data: MlswArgusFrameReadRequestInterface): Promise<MlswArgusFrameReadResponse> {

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_mlswArgusFrameRead },
                    data
                ).pipe(timeout(5000)),
                { defaultValue: undefined }
            );

            return {
                code: result?.code ?? MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            };

        } catch (error) {

            const errorMsg = 'Falha ao ler o frame do Argus do MLSW';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg,
            };
        }
    }
}
