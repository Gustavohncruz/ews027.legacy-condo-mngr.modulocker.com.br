import { ITransactionIntegracao, ITransactionQtd } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-search-qtd-transaction.interface';
export declare class TransactionIntegracaoDto implements ITransactionIntegracao {
    UUIDTRANSACAO?: string;
    UUIDUSUARIO?: string;
    DHTRANSACAO?: string;
    UUIDINTEGRADOR?: string;
    UUIDINSTALL?: string;
    UUIDMCM?: string;
    BOX?: number;
    STTRANSACAO?: number;
    TICKET?: string;
    SIZE?: string;
    DHINICIO?: string;
    DHFIM?: string;
    DSINSTALL?: string;
    DSMCM?: string;
    NMUSUARIO?: string;
    PSW?: string;
}
export declare class TransactionQtdDto implements ITransactionQtd {
    QTD: number;
}
