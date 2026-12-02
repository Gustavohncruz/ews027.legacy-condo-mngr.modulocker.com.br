/**
 * Os valores de `MLQUEUECMD`, a fila de comandos que o servico do Delphi
 * consome e leva ao equipamento.
 *
 * Nenhum deles e escolha nossa: a rota e a que a fila reconhece, e o `STCMD` e
 * o que ela grava. Quem enfileira (a renovacao) e quem le o resultado (o
 * detalhe do console) precisam falar os mesmos valores.
 */
export class LegacyQueueCmd {

    /** A rota que o servico de fila do Delphi reconhece como renovacao. */
    static readonly RENEW_URL = '/modulockerrest/v1/api/transaction/renew';

    /**
     * O `STCMD` de comando concluido: o equipamento aceitou. Em QA so aparecem
     * este, o {@link LegacyQueueCmd.FAILED} e o zero de quem espera a vez.
     */
    static readonly DONE = 4;

    /** O `STCMD` de comando que a fila deu por perdido. */
    static readonly FAILED = 8;
}
