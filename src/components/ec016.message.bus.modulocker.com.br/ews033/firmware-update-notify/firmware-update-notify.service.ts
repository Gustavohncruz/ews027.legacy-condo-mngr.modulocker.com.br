import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { FirmwareUpdateNotifyRequestInterface } from "./types/firmware-update-notify-request.interface";
import { FirmwareUpdateNotifyResponse } from "./types/firmware-update-notify-response.interface";

@Injectable()
export class BusFirmwareUpdateNotifyService {

    private readonly logger = new Logger(BusFirmwareUpdateNotifyService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async notify(data: FirmwareUpdateNotifyRequestInterface): Promise<FirmwareUpdateNotifyResponse> {

        let response: FirmwareUpdateNotifyResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_firmwareUpdateNotify },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao notificar firmware OTA no dispositivo';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
