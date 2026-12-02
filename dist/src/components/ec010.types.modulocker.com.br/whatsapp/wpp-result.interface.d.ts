export declare enum WppResultEnum {
    sended = 0,
    errorOnSend = 1
}
export interface WppResultInterface {
    transactionId: string;
    status: WppResultEnum;
}
