import { MlTamanhoBoxInterface } from "./MlTamanhoBox.interface";
export declare class MlTamanhoBox implements MlTamanhoBoxInterface {
    idTamanhoBox: number;
    descricao: string;
    altura: number;
    largura: number;
    profundidade: number;
    idMlTipoBox: number;
    serialize(): this;
}
