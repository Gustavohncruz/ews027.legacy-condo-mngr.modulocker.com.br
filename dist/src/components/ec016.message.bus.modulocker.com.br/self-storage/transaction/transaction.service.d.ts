import { ClientProxy } from "@nestjs/microservices";
import { SSTransactionExtraTaxReqInterface, SSTransactionNewPeriodReqInterface, SSTransactionReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/transaction/ss-transaction-request.interface";
import { SSTransactionStepInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/transaction-steps/ss-transaction-step.interface";
import { SSTransactionPurgeReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/transaction/purge-transaction-request.interface";
export declare class BusSSTransactionService {
    private readonly client;
    constructor(client: ClientProxy);
    create(data: SSTransactionReqInterface): Promise<any>;
    transactionStep(data: SSTransactionStepInterface): Promise<any>;
    addNewPeriod(data: SSTransactionNewPeriodReqInterface): Promise<any>;
    transactionExtraTax(data: SSTransactionExtraTaxReqInterface): Promise<any>;
    purge(data: SSTransactionPurgeReqInterface): Promise<any>;
}
