import { MlEnderecoInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface";
import { MlTipoComplementoInterface } from "../MlTipoComplemento/MlTipoComplemento.interface";

export interface MlComplementoInterface {
    idComplemento?: number;
    idTipoComplemento: MlTipoComplementoInterface;
    vlComplemento: string;
    ordem: number; 
    uuidComplemento?: string;
    idEndereco: MlEnderecoInterface;    
}