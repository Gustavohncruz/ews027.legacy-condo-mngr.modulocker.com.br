/**
 * Envelope de encaminhamento do modem CPE (device -> ews033 -> ews045).
 *
 * Mesma forma do `MlswIotNotifyInterface`: so o ews033 fala com o broker, e o
 * `serialNumber` vem do `metadata` da mensagem Atrio.
 */
export interface ModemIotNotifyInterface<T> {
    serialNumber: string;
    payload: T;
}
