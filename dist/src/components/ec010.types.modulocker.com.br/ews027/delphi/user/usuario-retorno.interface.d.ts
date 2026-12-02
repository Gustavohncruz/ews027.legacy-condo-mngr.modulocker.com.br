import { UsuarioUpdateInterface } from "./usuarioUpdate.interface";
export interface ComplementoRetornoInterface {
    uuidComplemento?: string;
    dsComplemento: string;
    vlComplemento: string;
}
export interface ModulockerRetornoInterface {
    snMcm?: string;
    uuidMcm?: string;
    stUsuario?: number;
    flUserAdm?: number;
    flManagementApp?: number;
    complemento: ComplementoRetornoInterface[];
}
export interface UsuarioRetornoInterface extends Omit<UsuarioUpdateInterface, 'modulocker'> {
    flReceiveInCommOnBoxes?: number;
    modulocker: ModulockerRetornoInterface[];
}
