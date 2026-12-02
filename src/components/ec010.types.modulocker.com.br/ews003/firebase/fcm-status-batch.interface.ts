// import { FirebaseDeliveryStatus } from 'src/common/models/firebase-message/firebase-message.interface';

export interface FcmStatusBatchReqInterface {
    messageIds: string[];
}

export interface FcmStatusItemInterface {
    messageId: string;
    /** chave do enum FirebaseMsgStatus (ex.: 'SENT', 'INVALID_TOKEN') */
    status: string;
    deliveryStatus: string|number;//FirebaseDeliveryStatus;
    fcmErrorCode?: string;
    updatedAt?: Date;
}

export interface FcmStatusBatchResInterface {
    items: FcmStatusItemInterface[];
}
