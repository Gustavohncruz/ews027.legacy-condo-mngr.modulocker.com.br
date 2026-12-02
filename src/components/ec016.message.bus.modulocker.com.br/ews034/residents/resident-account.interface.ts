/**
 * @description A conta do telefone na plataforma nova, para o legado escolher
 * a linha certa do `MLUSUARIO`.
 *
 * No ews034 o telefone **e a conta**, e os destinatarios (nome + unidade)
 * ficam pendurados nela. No legado cada destinatario e uma linha de
 * `MLUSUARIO` com o mesmo telefone, e entre elas o Delphi fica com a mais nova.
 * Quando a conta existe aqui, quem responde por "a pessoa deste telefone" e
 * ela: o `IDUSUARIO` que o app carrega e o `mlUsuarioIdx` da conta, e nao a
 * linha mais nova do legado.
 */
export interface ResidentAccountByPhoneRequest {
    /** Somente digitos, com DDI — como as duas plataformas guardam. */
    phone: string;
}

export interface ResidentAccountByPhoneResult {
    residentId: string;
    /**
     * O `MLUSUARIO.IDUSUARIO` da conta — o que o app carrega. Ausente enquanto
     * o legado ainda nao conhece a conta.
     */
    mlUsuarioIdx?: number;
}
