import { MlswIotNotifyInterface, MlswRejectedItemInterface } from "./mlsw-iot-notify.interface";
import { MlswRentState } from "./mlsw-rent-state.enum";
import { MlswRentStepType } from "./mlsw-rent-step-type.enum";

/** Modo do documento do usuário (§6.1): 5 dígitos (`short`) ou 11 (`full`) */
export type MlswDocType = 'short' | 'full';

/**
 * Step da reserva — CONTRATO_MLSW §7.
 */
export interface MlswRentStepInterface {
    /** UUID v4 do device (`tbl_006_rental_event_step.id`) — chave de idempotência */
    id: string;
    step: MlswRentStepType;
    /** ISO-8601 UTC, momento do fato no device */
    at: string;
    args: Record<string, any>;
}

/**
 * Reserva do MLSW — CONTRATO_MLSW §6.
 *
 * Reserva e steps chegam na MESMA mensagem: uma reserva pode nascer, evoluir e
 * terminar inteiramente offline e chegar toda de uma vez. A escrita é upsert
 * por `id`; reenvio nunca é erro.
 */
export interface MlswRentInterface {
    /** UUID v4 do device (`tbl_005_rental_event.id`) — chave de idempotência */
    id: string;
    /** serialNumber do equipamento */
    mlswSn: string;
    /** o que o usuário digitou, no modo de `docType` */
    userDoc: string;
    docType: MlswDocType;
    /** código público da reserva; sem origem no device, vai `null` (§6.1) */
    code: string | null;
    /** senha do usuário final, em claro — o backoffice pesquisa por ela */
    password: string;
    state: MlswRentState;
    /** número do box (`tag`) */
    box: number;
    size: number;
    /** ISO-8601 UTC, momento no device */
    startedAt: string;
    /** ISO-8601 UTC; `null` enquanto `active` */
    finishedAt: string | null;
    /** pode vir vazio num envio incremental */
    steps: MlswRentStepInterface[];
}

/** Corpo do `mlsw-rents-write`. Lote de no máximo 20 reservas (§3.2). */
export interface MlswRentsWritePayloadInterface {
    rents: MlswRentInterface[];
}

export type MlswRentsWriteRequestInterface = MlswIotNotifyInterface<MlswRentsWritePayloadInterface>;

export interface MlswRentsWriteResultInterface {
    /** ids de reserva gravados */
    accepted: string[];
    /** ids de step gravados */
    acceptedSteps: string[];
    rejected: MlswRejectedItemInterface[];
}
