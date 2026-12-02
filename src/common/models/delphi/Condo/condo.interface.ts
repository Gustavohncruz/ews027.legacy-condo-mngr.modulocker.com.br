import { MlEnderecoInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface";
import { MlMcmMlTipoComplementoInterface } from "../MlMcmMlTipoComplemento/MlMcmTipoComplemento.entity";
import { McmParameterInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/mcmParameter/mcmParameter.interface";

export interface CondoLegacyInterface {
    site?: string;
    id: string;
    description: string;
    idIntegrador?: number;
    idOwner: number;
}

export interface CondoLegacyUpdateInterface {
    id: string;
    description: string;
}

export interface CondoLegacyInsertInterface {
    razaosocial: string;
    cnpj: string;
    idintegrador?: number;
    endereco: MlEnderecoInterface;    
    complemento: MlMcmMlTipoComplementoInterface[];
    parameter: McmParameterInterface[];
}