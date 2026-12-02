import { MlswEventType } from "./mlsw-event-type.enum";
import { MlswIotNotifyInterface, MlswRejectedItemInterface } from "./mlsw-iot-notify.interface";

/**
 * Evento do MLSW — CONTRATO_MLSW §3.1 e §9.
 *
 * O tablet opera offline: `at` é o momento do fato NO EQUIPAMENTO, em UTC, e
 * pode diferir em dias da chegada ao servidor. O `receivedAt` é do servidor e
 * não trafega nesta interface.
 */
export interface MlswEventInterface {
    /** UUID v4 gerado no device na gravação local — chave de idempotência (§7.3) */
    id: string;
    type: MlswEventType;
    /** ISO-8601 UTC com milissegundos, momento do fato no device */
    at: string;
    /** conteúdo por tipo, §5. Evento sem argumento envia `{}` */
    args: Record<string, any>;
}

/** Corpo do `mlsw-events-write`. Sempre lote, no máximo 100 eventos (§3.1). */
export interface MlswEventsWritePayloadInterface {
    events: MlswEventInterface[];
}

export type MlswEventsWriteRequestInterface = MlswIotNotifyInterface<MlswEventsWritePayloadInterface>;

export interface MlswEventsWriteResultInterface {
    /** ids que o servidor gravou; o device só remove estes da fila */
    accepted: string[];
    rejected: MlswRejectedItemInterface[];
}
