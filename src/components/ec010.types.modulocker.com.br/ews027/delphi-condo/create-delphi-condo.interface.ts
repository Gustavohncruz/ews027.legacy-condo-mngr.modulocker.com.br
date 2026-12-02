import { MlEnderecoInterface } from "../../legacy-modulocker/ml-endereco/ml-endereco.interface";
import { CreateOwnerMlTipoComplementoInterface, UpdateOwnerMlTipoComplementoInterface } from "../delphi/owner-tipo-complemento/MlOwnerMlTipoComplemento.interface";

export interface CreateDelphiCondoInterface {
    uuidInstall: string;
    razaosocial: string;
    cnpj: string;
    idSite?: string;
    nmIntegrador?: string;
    endereco: MlEnderecoInterface;
    tipoComplemento: CreateOwnerMlTipoComplementoInterface[];
}

export interface UpdateDelphiCondoInterface {
    uuidInstall: string;
    razaosocial?: string;
    cnpj?: string;
    idSite?: string;
    nmIntegrador?: string;
    endereco?: MlEnderecoInterface;
    tipoComplemento?: UpdateOwnerMlTipoComplementoInterface[];
}