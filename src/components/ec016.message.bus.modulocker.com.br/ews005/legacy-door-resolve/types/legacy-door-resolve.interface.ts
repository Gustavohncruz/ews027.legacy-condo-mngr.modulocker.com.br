/**
 * Resolver a porta que ficou aberta, no equipamento LEGADO: ews027 -> ews005.
 *
 * E a **action 3** do app legado (`action/v1`), e nao um comando: o Delphi a
 * dispara no `pendingTransaction`, quando o morador ou o gestor decide concluir
 * ou cancelar uma entrega cuja porta ficou aberta
 * (`Model.Transaction.pas:8287`).
 *
 * O ews005 fala por **serial**; quem traduz `IDMCM` -> `SNMCM` e o ews027, que
 * e quem tem o `MLMCM`.
 */
export interface LegacyDoorResolveRequestInterface {
    /** Serial do equipamento legado, como esta' em tbl_ml_legacy */
    serialNumber: string;
    /** Identificador da ordem, ecoado pelo device na resposta. */
    tid: number;
    /** `0` conclui a entrega, `1` a cancela. E o que o app manda. */
    command: number;
    /** O destinatario da entrega, que o device registra na acao. */
    userId: number;
    /** `MLBOX.TAG`: a caixa dentro do equipamento, e nao o `IDBOX`. */
    boxTag: number;
}

export interface LegacyDoorResolveResponseInterface {
    /**
     * O equipamento aceitou a acao.
     *
     * **So com `true` o chamador pode gravar o novo estado**: no Delphi o
     * `UPDATE` da transacao vem depois do 200 do device.
     */
    ok: boolean;
    message?: string;
}
