import { MlMcmMlTipoComplementoInterface } from "./MlMcmTipoComplemento.entity";
import { MlTipoComplemento } from "../MlTipoComplemento/MlTipoComplemento.entity";
import { MlMcm } from "../MlMcm/MlMcm.entity";
export declare class MlMcmMlTipoComplemento implements MlMcmMlTipoComplementoInterface {
    idTipoComplemento: number;
    idMcm: number;
    ordem: number;
    tipoComplemento: MlTipoComplemento;
    mcm: MlMcm;
    serialize(): this;
}
