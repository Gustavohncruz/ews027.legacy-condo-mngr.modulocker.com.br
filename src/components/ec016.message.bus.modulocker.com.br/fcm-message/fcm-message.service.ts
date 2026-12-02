import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { FcmNewCredentialReqInterface, FcmSendResInterface, FcmPostOfficeReqInterface, FcmUnlockAppReqInterface, FcmNotificationAlertReqInterface, FcmAdmAuthorizationReqInterface, FcmCancelDeliveryReqInterface, FcmStatusItemInterface, FcmStatusBatchReqInterface, FcmStatusBatchResInterface, FcmDetailBatchReqInterface, FcmDetailBatchResInterface } from "src/components/ec010.types.modulocker.com.br/ews003/firebase";

@Injectable()
export class BusFcmMessageService {

    private readonly logger = new Logger(BusFcmMessageService.name);

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy,
    ) {}

    async sendNewCredential(data: FcmNewCredentialReqInterface): Promise<FcmSendResInterface> {
        return this.dispatch(MessageBusServicesName.fcmNewCredential, data);
    }

    async sendPostOffice(data: FcmPostOfficeReqInterface): Promise<FcmSendResInterface> {
        return this.dispatch(MessageBusServicesName.fcmPostOffice, data);
    }

    async sendUnlockApp(data: FcmUnlockAppReqInterface): Promise<FcmSendResInterface> {
        return this.dispatch(MessageBusServicesName.fcmUnlockApp, data);
    }

    async sendNotificationAlert(data: FcmNotificationAlertReqInterface): Promise<FcmSendResInterface> {
        return this.dispatch(MessageBusServicesName.fcmNotificationAlert, data);
    }

    async sendAdmAuthorization(data: FcmAdmAuthorizationReqInterface): Promise<FcmSendResInterface> {
        return this.dispatch(MessageBusServicesName.fcmAdmAuthorization, data);
    }

    async sendCancelDelivery(data: FcmCancelDeliveryReqInterface): Promise<FcmSendResInterface> {
        return this.dispatch(MessageBusServicesName.fcmCancelDelivery, data);
    }

    async getStatusBatch(messageIds: string[]): Promise<FcmStatusItemInterface[]> {

        if (!messageIds || messageIds.length === 0)
            return [];

        try {

            const payload: FcmStatusBatchReqInterface = { messageIds };
            const response: FcmStatusBatchResInterface = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.fcmStatusBatch },
                    payload,
                ).pipe(timeout(15000)),
            );

            return response?.items ?? [];

        } catch (error) {

            this.logger.error(`Erro ao consultar status FCM em lote -> ${JSON.stringify(error)}`);
            return [];
        }
    }

    async getDetailsBatch(messageIds: string[]): Promise<any[]> {

        if (!messageIds || messageIds.length === 0)
            return [];

        try {

            const payload: FcmDetailBatchReqInterface = { messageIds };
            const response: FcmDetailBatchResInterface = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.fcmDetailBatch },
                    payload,
                ).pipe(timeout(15000)),
            );

            return response?.items ?? [];

        } catch (error) {

            this.logger.error(`Erro ao consultar detalhes FCM em lote -> ${JSON.stringify(error)}`);
            return [];
        }
    }

    private async dispatch(cmd: string, data: any): Promise<FcmSendResInterface> {

        try {

            const response: FcmSendResInterface = await firstValueFrom(
                this.client.send({ cmd }, data).pipe(timeout(15000)),
            );

            return response;

        } catch (error) {

            const errorMsg = `Erro ao enviar FCM (${cmd})`;
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { success: false, error: errorMsg };
        }
    }
}
