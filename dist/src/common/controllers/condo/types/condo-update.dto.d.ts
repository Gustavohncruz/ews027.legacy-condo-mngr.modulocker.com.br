import { CreateDelphiCondoInterface, UpdateDelphiCondoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi-condo/create-delphi-condo.interface";
import { CreateOwnerMlTipoComplementoInterface, UpdateOwnerMlTipoComplementoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/owner-tipo-complemento/MlOwnerMlTipoComplemento.interface";
import { EnderecoDTO } from "./endereco.dto";
export declare class MlOwnerMlTipoComplementoUpdateDTO implements UpdateOwnerMlTipoComplementoInterface {
    uuidTipoComplemento: string;
    dsComplemento?: string;
    idOwner?: number;
    ordem?: number;
}
export declare class MlOwnerMlTipoComplementoDTO implements CreateOwnerMlTipoComplementoInterface {
    dsComplemento: string;
    idOwner?: number;
    ordem: number;
    uuidTipoComplemento?: string;
}
export declare class CondoUpdateDTO implements UpdateDelphiCondoInterface {
    uuidInstall: string;
    razaosocial?: string;
    cnpj?: string;
    idSite?: string;
    nmIntegrador?: string;
    endereco?: EnderecoDTO;
    tipoComplemento?: MlOwnerMlTipoComplementoUpdateDTO[];
}
export declare class CondoInsertDTO implements CreateDelphiCondoInterface {
    uuidInstall: string;
    razaosocial: string;
    cnpj: string;
    idSite?: string;
    nmIntegrador?: string;
    endereco: EnderecoDTO;
    tipoComplemento: MlOwnerMlTipoComplementoDTO[];
}
