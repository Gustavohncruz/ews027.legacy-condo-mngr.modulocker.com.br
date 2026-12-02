export interface SSTransactionInterface {
    localId: string;
    transactionCode: string;
    collectCode: string;
    emergencyCode: string;
    expiresAt: Date;
    paymentId?: string;
    paymentCode?: string;
    paymentExpiresAt?: Date;
    pixCopiaECola?: string;
}
