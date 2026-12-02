export interface IPasswordData {
    userId: string;
    password: string;
    name: string;
}
export interface ITransactionRenew {
    transactionId: string;
    modulockerSN: string;    
    localId: string;

    expiresAt: Date;
    password? : string;
    
    passwords?: IPasswordData[];
}