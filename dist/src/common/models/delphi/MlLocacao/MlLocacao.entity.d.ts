import { MlLocacaoInterface } from "./MlLocacao.interface";
export declare class MlLocacao implements MlLocacaoInterface {
    idLocacao: number;
    idTransacao: number;
    idBox: number;
    dhInicio: Date;
    dhFim: Date;
    qrCode: string;
    idMcm: number;
    dhInicioComm: Date;
    dhFimComm: Date;
}
