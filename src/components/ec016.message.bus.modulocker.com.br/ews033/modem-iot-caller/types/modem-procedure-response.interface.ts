import { MessageBusResponse } from "../../../message-bus-response.interface";
import {
    ModemDiagnosticsResultInterface,
    ModemRebootResultInterface
} from "src/components/ec010.types.modulocker.com.br/modem/modem-procedure.interface";
import { ModemOtaUpdateResultInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-ota-update.interface";
import { ModemTelemetryPayloadInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-telemetry.interface";

/**
 * Respostas das acoes sobre o modem.
 *
 * O `code` e' o do barramento, e nao o da procedure: e' ele que permite ao ews045
 * distinguir aparelho fora do ar (NotFound) de comando que falhou no aparelho
 * (BadRequest). O `payload` e' a resposta do aparelho, integra.
 */

export interface ModemStatusReadResponse extends MessageBusResponse {
    payload?: ModemTelemetryPayloadInterface;
}

export interface ModemDiagnosticsReadResponse extends MessageBusResponse {
    payload?: ModemDiagnosticsResultInterface;
}

export interface ModemRebootResponse extends MessageBusResponse {
    payload?: ModemRebootResultInterface;
}

/** O repasse de RPC devolve o corpo do `router.cgi` como veio: quem pediu sabe o formato. */
export interface ModemRpcForwardResponse extends MessageBusResponse {
    payload?: any;
}

export interface ModemPdpRecreateResponse extends MessageBusResponse {
    payload?: undefined;
}

/** A resposta do aparelho a ordem de atualizacao. O progresso vem pela trilha, nao daqui. */
export interface ModemOtaUpdateResponse extends MessageBusResponse {
    payload?: ModemOtaUpdateResultInterface;
}

/** O aparelho responde 202 ao aviso e busca as settings depois, fora da callback do MQTT. */
export interface ModemSettingsRefetchResponse extends MessageBusResponse {
    payload?: unknown;
}

/** O aparelho responde 202 e pisca o LED por 10 s, fora da callback do MQTT. */
export interface ModemIdentifyResponse extends MessageBusResponse {
    payload?: unknown;
}

/** O aparelho responde 202 e faz o pulso fora da callback do MQTT; 409 e' pulso ja em execucao. */
export interface ModemResetPulseResponse extends MessageBusResponse {
    payload?: unknown;
}
