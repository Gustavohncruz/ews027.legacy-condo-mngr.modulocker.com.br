/**
 * @description A identidade do morador no legado, pelo telefone.
 *
 * O `MLUSUARIO` do legado **e a pessoa**: uma linha por telefone, com um
 * endereco por modulocker e os complementos pendurados nele. O cadastro pelo
 * app do Delphi ja reaproveita por telefone (`SQL_CLIENTEUSERBYFONE`), e e essa
 * a regra que este canal expoe para a plataforma nova.
 *
 * Serve para o `IDUSUARIO` que o app carrega ser **o mesmo nas duas
 * plataformas**: o morador que nasce no ews034 pega aqui o numero do legado, e
 * o que ja existia no legado mantem o dele.
 */
export interface UserEnsureByPhoneRequest {
    /** Somente digitos, com DDI — como o legado guarda. */
    phone: string;
    /**
     * A chave de dados a adotar **quando a linha do legado ainda nao tem uma**.
     *
     * E o caso do morador que nasceu na plataforma nova: a chave dele ja existe
     * la, e o legado a recebe pronta em vez de sortear outra. Linha que ja tem
     * chave nao troca — quem manda e o legado, porque e ele que a rotaciona no
     * bloqueio e no desbloqueio.
     */
    guid?: string;
    /**
     * O `uuidUsuario` a gravar **na linha que nascer agora**.
     *
     * O `MLUSUARIO` e localizado por esse uuid na gravacao do morador e no
     * insert da encomenda. Sem ele a linha nasce com o uuid que o banco legado
     * sorteia, e o lado de la deixa de reconhecer a mesma pessoa: nome e token
     * nao chegam, e a encomenda e recusada com "usuario nao encontrado".
     *
     * Linha reaproveitada por telefone **nao troca** de uuid: ela ja existia no
     * Delphi antes da plataforma nova, e reescrever esse identificador e outra
     * conversa.
     */
    uuidUsuario?: string;
    /**
     * O `IDUSUARIO` que a conta da plataforma nova ja carrega.
     *
     * No legado o mesmo telefone tem uma linha por destinatario, e sem este
     * numero vale a regra do Delphi: a mais nova. Quando vem, e a linha existe
     * com este telefone, e ela que responde — e a conta nao troca de
     * `IDUSUARIO` so porque nasceu um destinatario novo.
     */
    idUsuario?: number;
}

export interface UserEnsureByPhoneResult {
    /** `MLUSUARIO.IDUSUARIO`. */
    idUsuario: number;
    /** `MLUSUARIO.UUIDUSUARIO` — o oferecido, quando a linha nasceu agora; senao o do legado. */
    uuidUsuario: string;
    /** `false` quando a linha acabou de ser criada por esta chamada. */
    reused: boolean;
    /**
     * `MLUSUARIO.GUID` — a chave de dados do morador, ja depois da adocao.
     *
     * **E ela que vale para os dois lados.** Com ela a senha de retirada
     * cifrada por qualquer uma das plataformas abre no mesmo aparelho; com duas
     * chaves diferentes, metade da lista de encomendas sai indecifravel.
     *
     * Vazia quando o legado ainda nao emitiu nenhuma para a pessoa.
     */
    guid: string;
}
