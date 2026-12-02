import { ClientProxy } from "@nestjs/microservices";
import { FcmNewCredentialReqInterface, FcmSendResInterface, FcmPostOfficeReqInterface, FcmUnlockAppReqInterface, FcmNotificationAlertReqInterface, FcmAdmAuthorizationReqInterface, FcmCancelDeliveryReqInterface, FcmStatusItemInterface } from "src/components/ec010.types.modulocker.com.br/ews003/firebase";
export declare class BusFcmMessageService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    sendNewCredential(data: FcmNewCredentialReqInterface): Promise<FcmSendResInterface>;
    sendPostOffice(data: FcmPostOfficeReqInterface): Promise<FcmSendResInterface>;
    sendUnlockApp(data: FcmUnlockAppReqInterface): Promise<FcmSendResInterface>;
    sendNotificationAlert(data: FcmNotificationAlertReqInterface): Promise<FcmSendResInterface>;
    sendAdmAuthorization(data: FcmAdmAuthorizationReqInterface): Promise<FcmSendResInterface>;
    sendCancelDelivery(data: FcmCancelDeliveryReqInterface): Promise<FcmSendResInterface>;
    getStatusBatch(messageIds: string[]): Promise<FcmStatusItemInterface[]>;
    getDetailsBatch(messageIds: string[]): Promise<any[]>;
    private dispatch;
}
