import { ModemIotNotifyInterface } from "./modem-iot-notify.interface";
import { ModemProcedureRequestInterface } from "./modem-procedure.interface";
export interface ModemResetPulseRequestInterface extends ModemProcedureRequestInterface {
    durationMs: number;
}
export interface ModemResetPulseDonePayloadInterface {
    durationMs: number;
    startedAt: number;
    endedAt: number;
    ok: boolean;
    error?: string;
}
export type ModemResetPulseDoneWriteRequestInterface = ModemIotNotifyInterface<ModemResetPulseDonePayloadInterface>;
