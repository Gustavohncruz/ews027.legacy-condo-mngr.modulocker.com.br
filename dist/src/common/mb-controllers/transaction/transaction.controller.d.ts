import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { TransactionService } from "src/common/services/delphi/transaction/transaction.service";
import { TransactionInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-insert.interface";
import { TransactionUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-update.interface";
import { TransactionResponseInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-response.interface";
import { TransactionIsFinishedRequestInterface, TransactionIsFinishedBusResponseInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-finished.interface";
export declare class BusTransactionController {
    private readonly transactionService;
    constructor(transactionService: TransactionService);
    insertTransaction(data: TransactionInsertInterface): Promise<TransactionResponseInterface>;
    updateTransaction(data: TransactionUpdateInterface): Promise<MessageBusResponse>;
    isTransactionFinished(data: TransactionIsFinishedRequestInterface): Promise<TransactionIsFinishedBusResponseInterface>;
}
