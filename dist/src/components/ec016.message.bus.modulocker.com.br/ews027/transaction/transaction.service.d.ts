import { ClientProxy } from "@nestjs/microservices";
import { TransactionInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-insert.interface";
import { TransactionUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-update.interface";
import { TransactionResponseInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-response.interface";
import { TransactionIsFinishedRequestInterface, TransactionIsFinishedBusResponseInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-finished.interface";
export declare class BusDelphiTransactionService {
    private readonly client;
    constructor(client: ClientProxy);
    insertTransaction(transaction: TransactionInsertInterface): Promise<TransactionResponseInterface>;
    updateTransaction(transaction: TransactionUpdateInterface): Promise<any>;
    isTransactionFinished(request: TransactionIsFinishedRequestInterface): Promise<TransactionIsFinishedBusResponseInterface>;
}
