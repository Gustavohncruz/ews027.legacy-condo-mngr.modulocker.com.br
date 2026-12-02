import { TransactionStatusLegacy } from "../delphi/transaction/types/transaction-types";
export interface LegacyTransactionLogInterface {
    idLogTransacao: number;
    idStTransacao: TransactionStatusLegacy;
    nome: string;
    dhLogTransacao: string;
    obs: string;
}
export interface LegacyDeliveryItemInterface {
    idTransacao: number;
    uuidTransacao: string;
    idUsuarioDest: number;
    snMcm: string;
    tag: number;
    tamanho: string;
    dhTransacao: string;
    dhInicio?: string;
    dhFim?: string;
    dhValidity: string;
    stTransacao: TransactionStatusLegacy;
    dtStTransacao?: string;
    entregador?: number;
    deliveryMode?: number;
    obs?: string;
    psw?: string;
    logs: LegacyTransactionLogInterface[];
}
export interface LegacyDeliveryPageRequestInterface {
    uuidInstall: string;
    offset: number;
    limit: number;
    since?: string;
    sinceStatusChange?: string;
    onlyPending?: boolean;
}
export interface LegacyDeliveryPageInterface {
    uuidInstall: string;
    total: number;
    offset: number;
    limit: number;
    items: LegacyDeliveryItemInterface[];
}
