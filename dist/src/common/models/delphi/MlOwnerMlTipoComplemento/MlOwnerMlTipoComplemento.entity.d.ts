import { MlTipoComplemento } from "../MlTipoComplemento/MlTipoComplemento.entity";
import { MlOwner } from "../MlOwner/MlOwner.entity";
import { MlOwnerMlTipoComplementoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/owner-tipo-complemento/MlOwnerMlTipoComplemento.interface";
export declare class MlOwnerMlTipoComplemento implements MlOwnerMlTipoComplementoInterface {
    idTipoComplemento: number;
    idOwner: number;
    ordem: number;
    uuidTipoComplemento: string;
    tipoComplemento: MlTipoComplemento;
    owner: MlOwner;
    serialize(): this;
}
