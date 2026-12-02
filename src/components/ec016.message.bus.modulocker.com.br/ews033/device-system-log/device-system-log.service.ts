import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { DeviceSystemLogTailRequest } from "src/components/ec010.types.modulocker.com.br/ews033/device-system-log/device-system-log.interface";

@Injectable()
export class BusDeviceSystemLogService {

    private readonly logger = new Logger(BusDeviceSystemLogService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    /**
     * Cauda do log de vários dispositivos numa chamada. O log é grande: quem
     * chama define quantas linhas quer, e o ews033 corta antes de responder.
     */
    async tail(request: DeviceSystemLogTailRequest): Promise<MessageBusResponse> {

        const response: MessageBusResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_deviceSystemLogTail },
                    request
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao ler o log dos dispositivos';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
