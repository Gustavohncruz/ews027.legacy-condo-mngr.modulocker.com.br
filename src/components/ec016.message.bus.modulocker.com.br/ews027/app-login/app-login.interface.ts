/**
 * O `login_mobile` do app, do lado legado.
 *
 * O app manda Basic e um header `newuser`, e o par muda de significado conforme
 * ele — e o header troca a consulta de autenticacao inteira
 * (`Infra/Authentication.pas:212`):
 *
 * | `newuser` | usuario | senha | consulta |
 * |---|---|---|---|
 * | ausente ou `0` | `GUID` | `IDUSUARIO` | `WHERE IDUSUARIO = <senha> AND GUID = <usuario>` |
 * | `1` | `sha256(telefone + codigo)` | telefone | `WHERE TELEFONE = <senha> AND ADDTOKEN = <usuario>` |
 *
 * O primeiro e o login de quem ja se cadastrou; o segundo e o da instalacao
 * nova, logo depois da mensagem com o codigo.
 */
export interface AppLoginRequest {
    /** `true` quando o app mandou `newuser: 1`. */
    newUser: boolean;
    username: string;
    password: string;
}

/**
 * Quem entrou.
 *
 * O `MLUSUARIO` ja existe nos dois caminhos — no da instalacao nova ele foi
 * criado no `ews027_appActivationStart` —, entao o `idUsuario` sempre vem.
 *
 * **O 426 do legado nao se reproduz.** Depois de autenticar, o Delphi verifica
 * se algum MCM do usuario tem `ISUPGRADED = 1` e recusa com "MCM indisponivel
 * no sistema". Quem decide para qual plataforma a requisicao vai e o roteamento
 * do ews044, antes de chegar aqui.
 */
export interface AppLoginResult {
    idUsuario: number;
    phone: string;
}

export interface AppRenewGuidRequest {
    idUsuario: number;
}

/**
 * A chave que decifra a senha de retirada no aparelho — 64 hexadecimais.
 *
 * Aqui ela **rotaciona**: o `UpdateGUID` (`Model.clientUser.pas:4680`) sorteia
 * 32 bytes novos a cada cadastro, e e por isso que o canal se chama `renew` e
 * nao `ensure` como o equivalente do ews034, onde a chave e emitida uma vez e
 * nunca troca. O nome guarda a diferenca; um nome comum a esconderia.
 *
 * Sao 64 hexadecimais corridos porque o app faz `hex.decode` para montar a
 * chave AES — UUID canonico, com hifen, quebra no parse.
 */
export interface AppRenewGuidResult {
    guid: string;
}
