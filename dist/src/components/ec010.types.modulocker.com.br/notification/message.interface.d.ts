import { WhatsAppMessageTypes } from "../whatsapp/wpp-message.interface";
import { ITransactionNotify } from "./transaction-notify.interface";
export declare enum NotificationOptionsEnum {
    whatsapp = 0,
    push = 1,
    sms = 2,
    integrators = 3,
    callback = 4
}
export declare enum NotificationTypeEnum {
    newCredential = "1",
    unlockApp = "2",
    notificationAlert = "3",
    postOffice = "4",
    admAuthorization = "5"
}
export interface IMessage {
    title?: string;
    body?: string;
    wppMessage?: string;
    type: NotificationOptionsEnum[];
    wppType?: WhatsAppMessageTypes;
    phone?: string;
    username?: string;
    email?: string;
    firebaseToken?: string;
    emailSubject?: string;
    userId?: string;
    emailTemplate?: string;
    credentialType?: NotificationTypeEnum;
    transaction: ITransactionNotify;
}
