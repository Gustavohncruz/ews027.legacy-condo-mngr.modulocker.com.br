import { ModemIotNotifyInterface } from "./modem-iot-notify.interface";
import { ModemProcedureRequestInterface } from "./modem-procedure.interface";

/**
 * `modem-reset-pulse` — pulso na linha de reset do equipamento ligado ao modem.
 *
 * O aparelho responde assim que decide: 202 e' pulso iniciado, 409 e' "ja ha pulso em
 * execucao", 400 e' duracao invalida e 500 e' falha ao acionar a linha. O fim do pulso
 * volta depois, pelo `modem-reset-pulse-done`.
 */
export interface ModemResetPulseRequestInterface extends ModemProcedureRequestInterface {
    durationMs: number;
}

/** Aviso do fim do pulso (`modem-reset-pulse-done`); os instantes em epoch ms. */
export interface ModemResetPulseDonePayloadInterface {
    durationMs: number;
    startedAt: number;
    endedAt: number;
    ok: boolean;
    error?: string;
}

export type ModemResetPulseDoneWriteRequestInterface = ModemIotNotifyInterface<ModemResetPulseDonePayloadInterface>;
