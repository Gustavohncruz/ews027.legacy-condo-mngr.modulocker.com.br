import { MlCredencialInterface, MlLocacaoInterface, MlTransacaoInterface } from "./transaction.interface";
export declare class MlTransacaoDTO implements MlTransacaoInterface {
    idTransacao?: number;
    idUsuarioSource?: number;
    idUsuarioDest?: number;
    dhTransacao?: Date;
    tpTransacao?: number;
    formaEnvio?: number;
    formaRetirada?: number;
    origem?: number;
    stTransacao?: number;
    psw?: string;
    dhComm?: Date;
    comprovante?: string;
    dtStTransacao?: Date;
    uuidTransacao?: string;
    entregador?: number;
    deliveryMode?: number;
    flgNotif?: number;
    dhValidity?: Date;
}
export declare class MlLocacaoDTO implements MlLocacaoInterface {
    idLocacao?: number;
    idTransacao: number;
    idBox: number;
    dhInicio?: Date;
    dhFim?: Date;
    qrCode?: string;
    idMcm?: number;
    dhInicioComm?: Date;
    dhFimComm?: Date;
}
export declare class MlCredencialDTO implements MlCredencialInterface {
    idCredencial?: number;
    idTransacao: number;
    idUsuario: number;
    qrCode?: string;
    psw?: string;
}
