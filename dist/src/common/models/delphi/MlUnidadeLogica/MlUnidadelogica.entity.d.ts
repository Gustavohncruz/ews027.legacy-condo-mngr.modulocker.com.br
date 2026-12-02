import { MlUnidadeLogicaInterface } from "./MlUnidadelogica.interface";
export declare class MlUnidadeLogica implements MlUnidadeLogicaInterface {
    idUnidadeLogica: number;
    idModeloNegocio: number;
    dhAtivacao: Date;
    idModule: number;
    dsUnidade: string;
    stUnidadeLogica: number;
    uuidUnidadeLogica: string;
    serialize(): this;
}
