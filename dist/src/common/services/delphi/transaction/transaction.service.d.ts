import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource, Repository } from "typeorm";
import { MlUsuario } from "src/common/models/delphi/MlUsuario/MlUsuario.entity";
import { TransactionInsertDTO } from "src/common/controllers/transaction/types/transaction-insert.dto";
import { MlTransacao } from "src/common/models/delphi/MlTransacao/MlTransacao.entity";
import { TransactionUpdateDTO } from "src/common/controllers/transaction/types/transaction-update.dto";
import { MlBox } from "src/common/models/delphi/MlBox/MlBox.entity";
import { TransactionInsertResponse } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-response.interface";
export declare class TransactionService extends ListAndCountService<MlTransacao> {
    private readonly mlTransacaoRepo;
    private readonly mlMcmRepo;
    private readonly mlUsuarioRepo;
    private readonly mlBoxRepo;
    private dataSource;
    protected entityClass: any;
    constructor(mlTransacaoRepo: Repository<MlTransacao>, mlMcmRepo: Repository<MlMcm>, mlUsuarioRepo: Repository<MlUsuario>, mlBoxRepo: Repository<MlBox>, dataSource: DataSource);
    insertTransaction(dto: TransactionInsertDTO): Promise<TransactionInsertResponse>;
    private senderAdmPushNotification;
    updateTransaction(dto: TransactionUpdateDTO): Promise<any>;
    isTransactionFinished(uuidTransaction: string): Promise<boolean>;
    encryptString(psw: string): string | null;
    decryptString(encrypted: string): string | null;
}
