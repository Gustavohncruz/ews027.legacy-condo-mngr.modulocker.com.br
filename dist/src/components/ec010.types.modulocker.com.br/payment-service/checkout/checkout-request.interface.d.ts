export declare enum PaymentType {
    Pix = 0,
    Debit = 1,
    Credit = 2
}
export declare const PaymentTypeLabels: Record<PaymentType, string>;
export declare enum CheckoutStatus {
    WaitingPayment = 0,
    PaymentReceived = 1,
    FailedToRequestPayment = 2,
    FailedToReceive = 3,
    WaitingDevolving = 4,
    Devolved = 5
}
export declare const CheckoutStatusLabels: Record<CheckoutStatus, string>;
export declare enum CheckoutPublicStatus {
    WaitingPayment = 0,
    PaymentReceived = 1,
    FailedToReceive = 3,
    WaitingDevolving = 4,
    Devolved = 5
}
export declare const CheckoutStatusPublicLabels: Record<CheckoutStatus, string>;
export interface CheckoutRequestInterface {
    amount: number;
    ownerId: string;
    transactionId: string;
    transactionCode: string;
    local?: string;
    localId?: string;
    modulocker: string;
    modulockerSn: string;
    modulockerId: string;
    useElginPayment: boolean;
    purpose?: PayOrderPurpose;
    paymentType: PaymentType;
    paymentStatus?: CheckoutStatus;
}
export declare enum PayOrderPurpose {
    Location = 0,
    ExtraTax = 1
}
export declare enum PurposeLabel {
    Location = "Loca\u00E7\u00E3o",
    ExtraTax = "Tarifa Adicional"
}
