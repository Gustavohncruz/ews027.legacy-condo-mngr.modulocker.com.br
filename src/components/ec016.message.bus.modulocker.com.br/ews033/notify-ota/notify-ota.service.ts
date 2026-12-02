import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { NotifyOtaRequestInterface } from "./types/notify-ota-request.interface";
import { NotifyOtaResponse } from "./types/notify-ota-response.interface";

@Injectable()
export class BusNotifyOtaService {

    private readonly logger = new Logger(BusNotifyOtaService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async notify(data: NotifyOtaRequestInterface): Promise<NotifyOtaResponse> {

        let response: NotifyOtaResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_notifyOta },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao notificar OTA no dispositivo';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
