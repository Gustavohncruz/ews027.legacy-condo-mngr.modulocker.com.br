import { MlUsuarioAdmAcessoInterface } from "./MlUsuarioAdmAcesso.interface";
export declare class MlUsuarioAdmAcesso implements MlUsuarioAdmAcessoInterface {
    idUsuarioAdmAcesso: number;
    idUsuario: number;
    idGrupoUsuario: number;
    diaSemana: string;
    inicio: string;
    fim: string;
    serialize(): this;
}
