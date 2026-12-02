export interface ITransactionCancel {
    transactionId: string;
    modulockerSN: string;
    localId: string;
}

export interface ITransactionResolve {
    transactionId: string;
    modulockerSN: string;    
    localId: string;
}

export interface IBoxResolve {
    boxes: number[];
    modulockerSN: string;
}