import { ModulockerBoxSize } from "../modulocker/modulocker-box.interface";
export interface MessageAddressComplement {
    order: number;
    kind: string;
    value: string;
}
export interface ITransactionNotify {
    id: string;
    expiresAt: Date;
    ticket: string;
    password: string;
    deviceName: string;
    code: string;
    boxTag: number;
    boxSize: ModulockerBoxSize;
}
