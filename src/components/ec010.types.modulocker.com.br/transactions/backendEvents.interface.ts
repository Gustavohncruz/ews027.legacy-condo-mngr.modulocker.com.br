// import { TransactionsModel } from "../../../common/models/application/transaction/transaction/transaction.entity";

export enum BackendEvent {
    cancelTransaction = 0,
    renewCredentials = 1,
    retryNotifyResidents = 2,
    successOnNotifyResident = 3,
    errorOnNotifyResident = 4,
    timerTick = 5,
    confirmTransaction = 6,
    
    canceling = 7,
    sendedCanceled = 8,
    errorToSendCancel = 9,
    canceled = 10,
    errorToCancel= 11,
    resolveDoor = 12,

    sendActionResolveDoor = 13,
    successActionResolveDoor = 14,
    errorActionResolveDoor = 15,

    startExecCancelTransaction = 16,
    waitingExecCancelTransaction = 17,
    errorExecCancelTransaction = 18,
    timeoutExecCancelTransaction = 19,

    startExecRenewTransaction = 20,
    waitingExecRenewTransaction = 21,
    errorExecRenewTransaction = 22,
    timeoutExecRenewTransaction = 23,

    startExecResolveTransaction = 24,
    waitingExecResolveTransaction = 25,
    errorExecResolveTransaction = 26,
    timeoutExecResolveTransaction = 27,

    startExecResolveBox = 28,
    successExecResolveBox = 29,
    errorExecResolveBox = 30,
    timeoutExecResolveBox = 31,

    collectTransaction = 32,
    
    startExecCollect = 33,
    waitingExecCollect = 34,
    errorExecCollect = 35,
    timeoutExecCollect = 36,
}

export enum BackendEventResult {
    waitingForExecut=0,
    executedWithSuccess=1,
    executedWithError=2,
}

export interface IBackendEvent {
    idx?: number;
    id?: string;
    event: BackendEvent;
    transactionId: string;    
    result?: BackendEventResult;
    message?: string;
    executedAt?: Date;
    createdAt?: Date;
    args?: any;
    // transaction: TransactionsModel
}