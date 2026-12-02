import { MlswBoxState } from "./mlsw-status.interface";
import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
export type MlswBoxWritableState = Extract<MlswBoxState, 'available' | 'out_of_service'>;
export interface MlswBoxStateItemInterface {
    tag: number;
    state: MlswBoxWritableState;
    reason?: string;
}
export interface MlswBoxStateWriteRequestInterface extends MlswProcedureRequestInterface {
    boxes: MlswBoxStateItemInterface[];
}
export type MlswBoxStateRejectReason = 'unknown' | 'unenrolled' | 'occupied' | 'invalid_state' | 'write_failed';
export interface MlswBoxStateRejectedInterface {
    tag: number;
    reason: MlswBoxStateRejectReason;
}
export interface MlswBoxStateWriteResultInterface {
    written: number[];
    rejected: MlswBoxStateRejectedInterface[];
}
