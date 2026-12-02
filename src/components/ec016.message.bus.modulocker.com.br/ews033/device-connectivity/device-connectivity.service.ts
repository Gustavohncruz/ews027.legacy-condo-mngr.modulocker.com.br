import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { DeviceConnectivityBatchRequest } from "./device-connectivity.interface";

@Injectable()
export class BusDeviceConnectivityService {

    private readonly logger = new Logger(BusDeviceConnectivityService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    /**
     * Conectividade de vários devices numa chamada. O ews033 resolve a lista de
     * conectados no broker de uma vez, em vez de uma consulta por serial.
     */
    async connectivityBatch(request: DeviceConnectivityBatchRequest): Promise<MessageBusResponse> {

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_deviceConnectivityBatch },
                    request
                ).pipe(timeout(20000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao consultar a conectividade dos dispositivos';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
