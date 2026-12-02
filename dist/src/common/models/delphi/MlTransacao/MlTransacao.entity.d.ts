import { MlTransacaoInterface } from "./MlTransacao.interface";
export declare class MlTransacao implements MlTransacaoInterface {
    idTransacao: number;
    idUsuarioSource: number;
    idUsuarioDest: number;
    dhTransacao: Date;
    tpTransacao: number;
    formaEnvio: number;
    formaRetirada: number;
    origem: number;
    stTransacao: number;
    psw: string;
    dhComm: Date;
    comprovante: string;
    dtStTransacao: Date;
    uuidTransacao: string;
    entregador: number;
    deliveryMode: number;
    flgNotif: number;
    dhValidity: Date;
    obs?: string;
}
