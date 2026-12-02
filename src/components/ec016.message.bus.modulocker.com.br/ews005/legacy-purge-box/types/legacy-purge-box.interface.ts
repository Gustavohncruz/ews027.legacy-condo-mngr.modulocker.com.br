/**
 * Esvaziar uma caixa no equipamento LEGADO (Modulocker Condo Delphi): ews027 -> ews005.
 *
 * E' o comando 7 do app legado (`command/v1`), entregue pelo proxy
 * `ml.legacy.<serial>`. O Delphi o usa no cancelamento de entrega pelo sindico:
 * a caixa e' liberada e so' entao a transacao e' abortada no banco
 * (`Model.Transaction.pas:612`).
 *
 * O ews005 fala por **serial**; quem traduz `IDMCM` -> `SNMCM` e' o ews027, que
 * e' quem tem o `MLMCM`.
 */
export interface LegacyPurgeBoxRequestInterface {
    /** Serial do equipamento legado, como esta' em tbl_ml_legacy */
    serialNumber: string;
    /**
     * Identificador da ordem, ecoado pelo device na resposta.
     *
     * O Delphi manda aqui o `IDTRANSACAO`, e e' isso que o ews027 continua
     * mandando — e o que liga o comando a' entrega cancelada no log do proxy.
     */
    tid: number;
    /** `MLBOX.TAG`: a caixa dentro do equipamento, e nao o `IDBOX`. */
    box: number;
}

export interface LegacyPurgeBoxResponseInterface {
    /**
     * O equipamento aceitou o comando.
     *
     * **So' com `true` o chamador pode gravar o cancelamento**: no Delphi o
     * `UPDATE` da transacao vem depois do 200 do device, e nunca antes.
     */
    ok: boolean;
    message?: string;
}
