import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { PlatformNotificationRequestInterface } from "./platform-notification.interface";

/**
 * Pede ao ews003 uma notificação no sininho do console web.
 *
 * Não lança: a notificação é efeito posterior de uma operação que já
 * aconteceu, e quem chama decide o que fazer com o `code` da resposta.
 */
@Injectable()
export class BusPlatformNotificationService {

    private readonly logger = new Logger(BusPlatformNotificationService.name);

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) { }

    async request(payload: PlatformNotificationRequestInterface): Promise<MessageBusResponse> {

        const errorMsg = 'Falha ao pedir a notificação da plataforma';

        try {

            const result = await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews003_platformNotificationRequest }, payload)
                    .pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return {
                code: result?.code ?? MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            };

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
