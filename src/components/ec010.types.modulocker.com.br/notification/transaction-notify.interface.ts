import { ModulockerBoxSize } from "../modulocker/modulocker-box.interface";

export interface MessageAddressComplement {
    order: number;
    kind: string;
    value: string;
}

export interface ITransactionNotify {

    // Id da transação
    id: string;

    // Data de expiração da encomenda
    expiresAt: Date;

    // Métodos de retirada
    ticket: string;
    password: string;

    // Modulocker name
    deviceName: string
    code: string

    // Box info
    boxTag: number
    boxSize: ModulockerBoxSize
}