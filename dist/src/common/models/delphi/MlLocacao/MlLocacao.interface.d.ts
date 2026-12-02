export interface MlLocacaoInterface {
    idLocacao: number;
    idTransacao: number;
    idBox: number;
    dhInicio?: Date;
    dhFim?: Date;
    qrCode?: string;
    idMcm?: number;
    dhInicioComm?: Date;
    dhFimComm?: Date;
}
