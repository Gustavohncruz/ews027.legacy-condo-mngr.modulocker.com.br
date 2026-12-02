export interface MlTransacaoInterface {
    idTransacao: number;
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
