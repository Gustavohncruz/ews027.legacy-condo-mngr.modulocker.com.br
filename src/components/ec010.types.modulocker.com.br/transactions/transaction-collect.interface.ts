export interface ITransactionCollectExternalByUser {
    name: string;
    phone: string;
    reason: string;
}

export interface ITransactionCollect {
    transactionId: string;
    adminId: string;
    other?: ITransactionCollectExternalByUser;
}