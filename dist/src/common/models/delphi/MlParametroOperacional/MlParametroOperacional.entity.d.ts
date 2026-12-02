import { MlParametroOperacionalInterface } from "./MlParametroOperacional.interface";
export declare class MlParametroOperacional implements MlParametroOperacionalInterface {
    chave: string;
    idMcm: number;
    valor: string;
    serialize(): this;
}
