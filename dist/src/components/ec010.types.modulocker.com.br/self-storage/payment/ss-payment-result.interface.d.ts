export declare enum SSPaymentResultStatus {
    PAID = 0,
    NOT_PAID = 1
}
export interface SSPaymentResultInterface {
    id: string;
    result: SSPaymentResultStatus | string;
    paidAt: Date;
    paymentCode: string;
}
