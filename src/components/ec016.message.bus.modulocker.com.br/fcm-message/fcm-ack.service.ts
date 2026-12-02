import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { FcmAckReqInterface, FcmAckResInterface } from "src/components/ec010.types.modulocker.com.br/ews003/firebase";

@Injectable()
export class BusFcmAckService {

    private readonly logger = new Logger(BusFcmAckService.name);

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy,
    ) {}

    async ack(data: FcmAckReqInterface): Promise<FcmAckResInterface> {

        try {

            const response: FcmAckResInterface = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.fcmAck },
                    data,
                ).pipe(timeout(15000)),
            );

            return response;

        } catch (error) {

            const reason = `Erro ao enviar ACK FCM`;
            this.logger.error(`${reason} -> ${JSON.stringify(error)}`);
            return { success: false, reason };
        }
    }
}
