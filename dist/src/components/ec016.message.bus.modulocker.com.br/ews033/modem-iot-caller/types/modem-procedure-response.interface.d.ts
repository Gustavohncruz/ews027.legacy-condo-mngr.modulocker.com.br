import { MessageBusResponse } from "../../../message-bus-response.interface";
import { ModemDiagnosticsResultInterface, ModemRebootResultInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-procedure.interface";
import { ModemOtaUpdateResultInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-ota-update.interface";
import { ModemTelemetryPayloadInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-telemetry.interface";
export interface ModemStatusReadResponse extends MessageBusResponse {
    payload?: ModemTelemetryPayloadInterface;
}
export interface ModemDiagnosticsReadResponse extends MessageBusResponse {
    payload?: ModemDiagnosticsResultInterface;
}
export interface ModemRebootResponse extends MessageBusResponse {
    payload?: ModemRebootResultInterface;
}
export interface ModemRpcForwardResponse extends MessageBusResponse {
    payload?: any;
}
export interface ModemPdpRecreateResponse extends MessageBusResponse {
    payload?: undefined;
}
export interface ModemOtaUpdateResponse extends MessageBusResponse {
    payload?: ModemOtaUpdateResultInterface;
}
export interface ModemSettingsRefetchResponse extends MessageBusResponse {
    payload?: unknown;
}
export interface ModemIdentifyResponse extends MessageBusResponse {
    payload?: unknown;
}
export interface ModemResetPulseResponse extends MessageBusResponse {
    payload?: unknown;
}
