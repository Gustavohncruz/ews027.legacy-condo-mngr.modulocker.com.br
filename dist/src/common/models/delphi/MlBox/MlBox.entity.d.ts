import { MlBoxInterface } from "./MlBox.interface";
export declare class MlBox implements MlBoxInterface {
    idBox: number;
    idParametro: number;
    idUnidadeLogica: number;
    idTamanhoBox: number;
    situacao: number;
    dhInstalacao: Date;
    dhAtivacao: Date;
    dhDesinstalacao: Date;
    linha: number;
    coluna: number;
    numero: number;
    driverBox: number;
    channel: number;
    idTemplateBoxDetail: number;
    tag: number;
    serialize(): this;
}
