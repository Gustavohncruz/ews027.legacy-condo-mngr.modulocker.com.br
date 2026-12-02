export interface MlTransacaoInterface {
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
export interface MlLocacaoInterface {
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
export interface MlCredencialInterface {
    idCredencial?: number;
    idTransacao: number;
    idUsuario: number;
    qrCode?: string;
    psw?: string;
}
