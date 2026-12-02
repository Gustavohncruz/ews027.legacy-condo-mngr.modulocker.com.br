import { McmParameterInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/mcmParameter/mcmParameter.interface";
export declare class MlMcmParameter implements McmParameterInterface {
    idMcmParameter: number;
    idMcm: number;
    chave: string;
    valor: string;
    serialize(): this;
}
