export interface ITransactionIntegracaoOffSet {
    UUIDTRANSACAO?: string;
    UUIDUSUARIO?: string;
    UUIDINTEGRADOR?: string;
    UUIDINSTALL?: string;
    UUIDMCM?: string;
    BOX?: number;
    STTRANSACAO?: number;
    TICKET?: string;
    SIZE?: string;
    DHINICIO?: string | Date;
    DHFIM?: string | Date;
    DSINSTALL?: string;
    DSMCM?: string;
    NMUSUARIO?: string;
    PSW?: string;
    OFFSET: number;
    LIMIT: number;
}
export interface ITransactionIntegracao {
    UUIDTRANSACAO?: string;
    UUIDUSUARIO?: string;
    UUIDINTEGRADOR?: string;
    UUIDINSTALL?: string;
    UUIDMCM?: string;
    BOX?: number;
    STTRANSACAO?: number;
    TICKET?: string;
    SIZE?: string;
    DHINICIO?: string | Date;
    DHFIM?: string | Date;
    DSINSTALL?: string;
    DSMCM?: string;
    NMUSUARIO?: string;
    PSW?: string;
}
export interface ITransactionQtd {
    QTD: number;
}
