import { MlComplementoInterface } from "./MlComplemento.interface";
import { MlEnderecoModel } from "../MlEndereco/MlEndereco.entity";
import { MlTipoComplemento } from "../MlTipoComplemento/MlTipoComplemento.entity";
export declare class MlComplemento implements MlComplementoInterface {
    idComplemento: number;
    vlComplemento: string;
    ordem: number;
    uuidComplemento: string;
    idTipoComplemento: MlTipoComplemento;
    idEndereco: MlEnderecoModel;
    serialize(): this;
}
