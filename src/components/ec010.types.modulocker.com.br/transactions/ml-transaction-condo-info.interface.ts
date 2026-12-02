export interface ITransactionUnitDetail {
    order: number;
    kind: string;
    value: string;
}

export interface ITransactionUnit {
    description: string;
    kinds: ITransactionUnitDetail[];
}

export interface ITransactionCondoInfo {
    transactionId: string;
    condoId: string;
    condoName?: string;    
    createdAt: Date;
    updatedAt: Date;    
    unitId: string;    
    unitDetail: ITransactionUnit;
}