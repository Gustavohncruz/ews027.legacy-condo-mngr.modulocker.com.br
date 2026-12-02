/**
 * O `PATCH /api_mobile/clientUserAddToMcm` do app, do lado legado.
 *
 * O morador ja existe e aponta a camera para o QRCode de outro condominio. E o
 * `AddUserToMCM` do Delphi: acha o grupo daquele modulocker, cria ou reativa o
 * vinculo (`MLGRUPOUSUARIO_MLUSUARIO`) e deixa o endereco daquele modulocker e
 * os complementos vazios prontos — os valores chegam no `PUT clientUserApp`.
 *
 * Nao manda SMS: o morador ja esta logado, e o codigo do cadastro nao entra
 * nesta jornada.
 */
export interface UserAddToMcmRequest {
    /** Somente digitos, com DDI. E por ele que o morador e encontrado. */
    phone: string;
    /** `MLMCM.IDMCM` do modulocker que o QRCode identificou. */
    idMcm: number;
    /**
     * A chave de dados a adotar, quando a linha do legado ainda nao tem uma.
     *
     * O morador pode estar chegando da plataforma nova, e a chave dele ja
     * existe la. Ver o `bus-delphi-user-ensure-by-phone`.
     */
    guid?: string;
}

export interface UserAddToMcmResult {
    /** `MLUSUARIO.IDUSUARIO` — o `IDUSUARIO` do contrato do app. */
    idUsuario: number;
    /** `MLUSUARIO.GUID`, ja depois da adocao. */
    guid: string;
    /** `false` quando o vinculo com aquele modulocker acabou de ser criado. */
    alreadyLinked: boolean;
}
