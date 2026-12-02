import { MlEnderecoModel } from "../MlEndereco/MlEndereco.entity";
import { MlTipoComplemento } from "../MlTipoComplemento/MlTipoComplemento.entity";
export declare class MlMcmComplementoPadrao {
    idMcmComplementoPadrao: number;
    value: string;
    somentoNumero: number;
    uuidMcmComplementoPadrao: string;
    ordem: number;
    endereco: MlEnderecoModel;
    tipoComplemento: MlTipoComplemento;
}
