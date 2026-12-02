/**
 * A troca do telefone do destinatario, no legado.
 *
 * E o `clientUserUpdateFoneApp` do contrato do app — a tela em que o sindico
 * edita o telefone de outra pessoa. No Delphi e o
 * `TClientUserNewDest.UpdateFoneAdmApp` (`Model.clientUser.pas:4634`), que
 * recusa numero com menos de dez digitos e reescreve o `TELEFONE` daquele
 * `IDUSUARIO`. Nada mais: nem codigo por SMS, nem conferencia de quem pediu.
 *
 * O par na plataforma nova e o `ews034_appUserPhoneChange`, e a diferenca entre
 * os dois e so como o morador e endereçado — aqui pelo `IDUSUARIO`, la pelo
 * `residentId`.
 */
export interface AppUserPhoneChangeRequest {
    /** O dono do cadastro que vai trocar de numero. */
    idUsuario: number;
    /** O numero **novo**, so digitos, com DDI. */
    phone: string;
}

export interface AppUserPhoneChangeResult {
    idUsuario: number;
}
