import { MlUsuarioMlEnderecoInterface } from "./MlUsuarioMlEndereco.interface";
export declare class MlUsuarioMlEndereco implements MlUsuarioMlEnderecoInterface {
    idEndereco: number;
    idUsuario: number;
    idMcm: number;
    uuidEnderecoDUsuarioMcm: string;
    serialize(): this;
}
