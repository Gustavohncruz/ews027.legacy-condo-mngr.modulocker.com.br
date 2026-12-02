import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { DeviceOutboxPublishInterface } from "src/components/ec010.types.modulocker.com.br/ews033/device-outbox/device-outbox-publish.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";

@Injectable()
export class BusDeviceOutboxService {

    private readonly logger = new Logger(BusDeviceOutboxService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async publish(data: DeviceOutboxPublishInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_deviceOutboxPublish },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao publicar no device outbox';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Descarta tudo o que esta pendente no outbox de um device. `payload` traz
     * `{ serialNumber, discarded }`.
     */
    async discardPending(data: { serialNumber: string; reason: string }): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_deviceOutboxDiscardPending },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao descartar os pendentes do device outbox';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
