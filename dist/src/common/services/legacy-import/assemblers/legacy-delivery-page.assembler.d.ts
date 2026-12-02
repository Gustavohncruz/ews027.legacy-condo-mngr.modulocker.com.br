import { TransactionService } from "src/common/services/delphi/transaction/transaction.service";
import { LegacyDeliveryPageInterface, LegacyDeliveryPageRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-delivery-page.interface";
export interface RawDeliveryRow {
    idTransacao: number;
    uuidTransacao: string;
    idUsuarioDest: number;
    snMcm: string;
    tag: number;
    tamanho: string;
    dhTransacao: Date;
    dhInicio: Date;
    dhFim: Date;
    dhValidity: Date;
    stTransacao: number;
    dtStTransacao: Date;
    entregador: number;
    deliveryMode: number;
    obs: string;
    psw: string;
}
export interface RawDeliveryLogRow {
    idTransacao: number;
    idLogTransacao: number;
    idStTransacao: number;
    nome: string;
    dhLogTransacao: Date;
    obs: string;
}
export declare class LegacyDeliveryPageAssembler {
    private readonly transactionService;
    private readonly logger;
    constructor(transactionService: TransactionService);
    assemble(request: LegacyDeliveryPageRequestInterface, total: number, rows: RawDeliveryRow[], logs: RawDeliveryLogRow[]): LegacyDeliveryPageInterface;
    private toItem;
    private decipher;
    private groupLogs;
}
