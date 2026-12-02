import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { privateDecrypt } from "crypto";
import { ClientProxy } from "@nestjs/microservices";
import { IotNotifyInterface } from "src/components/ec010.types.modulocker.com.br/ews033/iot-notify/iot-notify.interface";
import { request } from "http";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";

@Injectable()
export class BusDeviceKeepaliveService {

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    async notify(data: IotNotifyInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceKeepalive },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {
            
            let errorMsg = 'Falha ao notificar keepalive';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}