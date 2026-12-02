import { UsuarioUpdateInterface } from "./usuarioUpdate.interface";

/**
 * Complemento devolvido pelo insert e pelo update do usuario.
 *
 * O `uuidComplemento` e opcional: no insert vem o gerado na
 * gravacao, no update vem o que foi enviado (ou o do banco,
 * quando nenhum complemento foi informado).
 */
export interface ComplementoRetornoInterface {
    uuidComplemento?: string;
    dsComplemento: string;
    vlComplemento: string;
}

/**
 * Modulocker devolvido pelo insert e pelo update do usuario,
 * com as flags e o status gravados no vinculo.
 *
 * O insert preenche o `snMcm`, porque ecoa o modulocker que
 * chegou na requisicao; o update preenche o `uuidMcm` do
 * modulocker encontrado, e nao devolve o `snMcm`.
 */
export interface ModulockerRetornoInterface {
    snMcm?: string;
    uuidMcm?: string;
    stUsuario?: number;
    flUserAdm?: number;
    flManagementApp?: number;
    complemento: ComplementoRetornoInterface[];
}

/**
 * Retorno do insert e do update do usuario — o mesmo objeto.
 *
 * E o proprio corpo da requisicao sobrescrito com os dados
 * salvos. Parte da interface do update, que e a do insert
 * mais o `idUsuario`. O `flReceiveInCommOnBoxes` e o nome da
 * coluna, ao lado do `flReceiveInCommonBoxes` que veio no corpo.
 */
export interface UsuarioRetornoInterface extends Omit<UsuarioUpdateInterface, 'modulocker'> {
    flReceiveInCommOnBoxes?: number;
    modulocker: ModulockerRetornoInterface[];
}
