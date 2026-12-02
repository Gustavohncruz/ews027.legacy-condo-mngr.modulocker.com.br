/**
 * A troca de telefone do morador que **ja existe**.
 *
 * **E uma excecao deliberada.** Na plataforma nova o telefone e a identidade da
 * conta: e por ele que o morador e achado, que o legado casa o `MLUSUARIO` e
 * que o pedido de ativacao encontra o dono. O cadastro (`ews034_appUserSave`)
 * enderaca a pessoa pelo telefone justamente por isso — e por isso mandar um
 * telefone novo para la nao troca o numero de ninguem: cria outro morador.
 *
 * Este canal existe para o unico caso em que o numero **precisa** mudar: a tela
 * de perfil do app, depois que o morador provou a posse do numero novo com o
 * codigo enviado para ele. O morador vem pelo `residentId`, e nao pelo
 * telefone, porque o telefone que chega ainda nao e o dele.
 */
export interface AppUserPhoneChangeRequest {
    /** O morador que troca de numero. */
    residentId: string;
    /** O numero **novo**, so digitos, com DDI. */
    phone: string;

    /**
     * O pedido de ativacao do numero novo, quando houve um. Fecha-lo e o que
     * impede o mesmo codigo de servir para uma segunda troca.
     */
    tokenHash?: string;
}

export interface AppUserPhoneChangeResult {
    residentId: string;
    /** O `MLUSUARIO.IDUSUARIO` desta pessoa, que o app carrega como `IDUSUARIO`. */
    mlUsuarioIdx?: number;
    /** O `IDUSUARIO` do contrato do app quando o legado ainda nao conhece a conta. */
    residentIdx: number;
    /** A mesma chave de dados de antes: trocar de numero nao troca a chave. */
    guid: string;
}
