/**
 * Envelope de encaminhamento do MLSW (device -> ews033 -> ews008).
 *
 * Mesma forma do `IotNotifyInterface` dos devices de condomínio, com o payload
 * tipado por remote-procedure. O `serialNumber` vem do `metadata` da mensagem
 * Átrio (CONTRATO_MLSW §1.5) e é a chave do equipamento no ews008.
 */
export interface MlswIotNotifyInterface<T> {
    serialNumber: string;
    payload: T;
}

/**
 * Item recusado por um remote-procedure de lote (§3.1, §3.2).
 *
 * O device só remove da fila o que foi aceito; item recusado por `unknown_type`
 * é descartado, qualquer outra razão volta para a fila.
 */
export interface MlswRejectedItemInterface {
    id: string;
    reason: string;
}
