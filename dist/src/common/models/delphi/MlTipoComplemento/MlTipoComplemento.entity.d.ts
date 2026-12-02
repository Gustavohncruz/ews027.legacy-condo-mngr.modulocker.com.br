import { MlTipoComplementoInterface } from "./MlTipoComplemento.interface";
export declare class MlTipoComplemento implements MlTipoComplementoInterface {
    idTipoComplemento: number;
    dsComplemento: string;
    uuidTipoComplemento: string;
    serialize(): this;
}
