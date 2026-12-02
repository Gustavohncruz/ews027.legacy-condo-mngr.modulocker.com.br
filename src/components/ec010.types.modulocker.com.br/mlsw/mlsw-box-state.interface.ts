import { MlswBoxState } from "./mlsw-status.interface";
import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";

/**
 * `mlsw-box-state-write` — CONTRATO_MLSW §2.11. Tira e devolve boxes ao serviço.
 *
 * Só transita entre `available` e `out_of_service`: `unenrolled` é consequência
 * do registro no barramento e `rented` é consequência de uma reserva, e deixar o
 * servidor escrever esses dois criaria estado que não corresponde ao hardware
 * nem à tabela de reservas do equipamento.
 */
export type MlswBoxWritableState = Extract<MlswBoxState, 'available' | 'out_of_service'>;

export interface MlswBoxStateItemInterface {
    tag: number;
    state: MlswBoxWritableState;
    /** Texto livre; vai para o `reason` do evento no trace */
    reason?: string;
}

export interface MlswBoxStateWriteRequestInterface extends MlswProcedureRequestInterface {
    boxes: MlswBoxStateItemInterface[];
}

/**
 * `occupied` é box com reserva ativa: cancela-se a reserva pelo `mlsw-rent-cancel`
 * antes de tirá-lo de serviço.
 */
export type MlswBoxStateRejectReason =
    | 'unknown'
    | 'unenrolled'
    | 'occupied'
    | 'invalid_state'
    | 'write_failed';

export interface MlswBoxStateRejectedInterface {
    tag: number;
    reason: MlswBoxStateRejectReason;
}

export interface MlswBoxStateWriteResultInterface {
    written: number[];
    rejected: MlswBoxStateRejectedInterface[];
}
