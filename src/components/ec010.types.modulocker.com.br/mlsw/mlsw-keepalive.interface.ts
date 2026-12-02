import { MlswIotNotifyInterface } from "./mlsw-iot-notify.interface";

/**
 * Keepalive — CONTRATO_MLSW §3.5 (`mlsw-keepalive-write`), intervalo de 60 s.
 *
 * Sem fila e sem retry: keepalive atrasado não vale nada, vale o próximo.
 * Não é a fonte de online/offline (isso é o LWT retained, §1.3); é a prova de
 * que a APLICAÇÃO está viva.
 */
export interface MlswKeepalivePayloadInterface {
    /** ISO-8601 UTC, momento do tick no device */
    at: string;
    appVersion: string;
    androidVersion: string;
    uptimeMs: number;
}

export type MlswKeepaliveWriteRequestInterface = MlswIotNotifyInterface<MlswKeepalivePayloadInterface>;
