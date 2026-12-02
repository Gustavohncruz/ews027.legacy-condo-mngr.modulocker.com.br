import { DataSource } from 'typeorm';
import { TransactionIntegracaoDto, TransactionQtdDto } from 'src/common/controllers/integrator/types/integrator-search-qtd-transaction.dto';
import { ITransactionIntegracao, ITransactionIntegracaoOffSet } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-search-qtd-transaction.interface';
import { IIntegracaoTransactionRenew } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-transaction-renew.interface';
import { TransactionPendingDto } from 'src/common/controllers/integrator/types/integrator-transaction-pending.dto';
import { McmHttpClientHelper } from 'src/common/helper/mcm-http-client.helper';
export declare class IntegratorTransactionService {
    private dataSource;
    private readonly mcmHttpClient;
    constructor(dataSource: DataSource, mcmHttpClient: McmHttpClientHelper);
    private buildTransactionWhereClause;
    IntegratorTransactionQTD(payload: ITransactionIntegracao): Promise<TransactionQtdDto>;
    IntegradorTransactions(payload: ITransactionIntegracaoOffSet): Promise<TransactionIntegracaoDto[]>;
    IntegradorTransactionRenew(payload: IIntegracaoTransactionRenew): Promise<void>;
    IntegratorTransactionPending(payload: TransactionPendingDto): Promise<void>;
    IntegratorTransactionDelete(payload: TransactionPendingDto): Promise<any>;
}
