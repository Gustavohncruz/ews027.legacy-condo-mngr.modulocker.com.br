import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { PlatformActionRequestInterface } from "src/components/ec010.types.modulocker.com.br/platform-health/platform-action.interface";
import { PlatformHealthProbeRequestInterface } from "src/components/ec010.types.modulocker.com.br/platform-health/platform-indicator.interface";

/**
 * Indicadores e ações de reparo das filas de entrada e saída dos dispositivos.
 *
 * O monitoramento não lê o banco de outro serviço: pergunta ao dono do dado e
 * devolve a ação de reparo pelo mesmo caminho.
 */
@Injectable()
export class BusDeviceQueuesHealthService {

    private readonly logger = new Logger(BusDeviceQueuesHealthService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async probe(request: PlatformHealthProbeRequestInterface): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_platformHealthProbe,
            request,
            'Falha ao consultar os indicadores das filas de entrada e saída dos dispositivos',
        );
    }

    async runAction(request: PlatformActionRequestInterface): Promise<MessageBusResponse> {
        return this.call(
            MessageBusServicesName.ews033_platformHealthAction,
            request,
            'Falha ao executar a ação de reparo das filas de entrada e saída dos dispositivos',
        );
    }

    private async call(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        const response: MessageBusResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send({ cmd }, payload).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
