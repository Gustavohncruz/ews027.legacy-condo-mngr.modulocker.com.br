import { TransactionInsertDTO } from "./types/transaction-insert.dto";
import { TransactionUpdateDTO } from "./types/transaction-update.dto";
import { TransactionService } from "src/common/services/delphi/transaction/transaction.service";
export declare class TransactionController {
    private readonly transactionService;
    constructor(transactionService: TransactionService);
    insertTransaction(dto: TransactionInsertDTO): Promise<import("../../../components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-response.interface").TransactionInsertResponse>;
    updateTransaction(dto: TransactionUpdateDTO): Promise<any>;
}
