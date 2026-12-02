import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import {
    AppBffAlertReadRequest,
    AppBffNotificationReadRequest,
} from "./types/app-bff-read.interface";
import { APP_BFF_READ_TIMEOUT_MS } from "./app-bff.const";

/**
 * Os alertas do app mobile na plataforma nova, pelo ews003.
 *
 * A notificacao vive aqui, e nao no ews034. O ews003 ja conhece a forma que o
 * app espera — o `NotificationAlertSerializer` monta exatamente esses campos
 * para o push —, entao a leitura e listar o que ele ja sabe enviar.
 */
@Injectable()
export class BusAppBffAlertService {

    private readonly logger = new Logger(BusAppBffAlertService.name);

    /**
     * `busWppClient` e nao um cliente proprio: e a fila do ews003, que os
     * servicos de FCM e de enroll deste componente ja usam. O nome e historico.
     */
    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) { }

    async readAlerts(request: AppBffAlertReadRequest): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews003_appBffAlertRead,
            request,
            'Falha ao ler alertas na plataforma nova',
        );
    }

    /** O ack de um alerta so, quando o push chega ao aparelho. */
    async readNotification(
        request: AppBffNotificationReadRequest,
    ): Promise<MessageBusResponse> {
        return this.ask(
            MessageBusServicesName.ews003_appBffNotificationRead,
            request,
            'Falha ao marcar a notificacao como lida na plataforma nova',
        );
    }

    private async ask(
        cmd: string,
        request: unknown,
        errorMsg: string,
    ): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd }, request)
                    .pipe(timeout(APP_BFF_READ_TIMEOUT_MS))
            );

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
