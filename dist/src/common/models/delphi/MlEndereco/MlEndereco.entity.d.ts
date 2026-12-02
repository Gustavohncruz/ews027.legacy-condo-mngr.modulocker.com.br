import { MlCidadeModel } from "./MlCidade.entity";
import { MlMcm } from "../MlMcm/MlMcm.entity";
import { MlEnderecoInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface";
import { MlMcmComplementoPadrao } from "../MlMcmComplementoPadrao/MlMcmComplementoPadrao.entity";
export declare class MlEnderecoModel implements MlEnderecoInterface {
    idEndereco: number;
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cep: string;
    mlMcm: MlMcm[];
    mlMcmComplementosPadrao: MlMcmComplementoPadrao[];
    cidade: MlCidadeModel;
}
