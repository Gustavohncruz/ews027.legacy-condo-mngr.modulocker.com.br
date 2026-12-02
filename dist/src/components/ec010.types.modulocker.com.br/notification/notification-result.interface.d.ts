import { NotificationOptionsEnum } from "./message.interface";
export declare enum NotificationResult {
    success = 0,
    errorOnProvider = 1,
    errorOnUserData = 2
}
export interface NotificationMessageResult {
    type: NotificationOptionsEnum | string;
    result: NotificationResult | string;
    message?: string;
    transactionId: string;
}
