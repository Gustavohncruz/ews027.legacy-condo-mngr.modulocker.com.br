export interface IOrders {
    userPhone: string;
    posName: string;
    price: number;
    mlName: string;
    paymentMethod: PaymentMethodEnum;
    box: number;
    txId?: string;
    reservationCode: string;
    nsu?: string;
    tryUntil: Date;
    status: PaymentStateEnum;
    result?: any;
    ownerId: string;
    expiration: number;
}
export declare enum PaymentMethodEnum {
    pagbank = 0
}
export declare enum PaymentMethodLabelsEnum {
    pagbank = "Pagbank"
}
export declare enum PaymentStateEnum {
    waitingToCreate = 0,
    errorToCreate = 1,
    waitingPayment = 2,
    paymentExpired = 3,
    payed = 4
}
export declare enum PaymentStateLabelsEnum {
    waitingToCreate = "Aguardando cria\u00E7\u00E3o",
    error = "Falha no pagamento",
    waitingPayment = "Aguardando pagamento",
    payed = "Pago"
}
