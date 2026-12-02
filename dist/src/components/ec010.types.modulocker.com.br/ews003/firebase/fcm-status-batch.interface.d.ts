export interface FcmStatusBatchReqInterface {
    messageIds: string[];
}
export interface FcmStatusItemInterface {
    messageId: string;
    status: string;
    deliveryStatus: string | number;
    fcmErrorCode?: string;
    updatedAt?: Date;
}
export interface FcmStatusBatchResInterface {
    items: FcmStatusItemInterface[];
}
