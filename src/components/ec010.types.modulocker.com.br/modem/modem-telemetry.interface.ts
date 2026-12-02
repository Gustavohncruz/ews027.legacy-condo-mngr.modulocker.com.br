import { ModemIotNotifyInterface } from "./modem-iot-notify.interface";

/**
 * Telemetria do modem (`modem-telemetry-write`), espacada ou por gatilho de
 * mudanca significativa. Os quatro grupos sao os que o agente monta em
 * `telemetry_to_json`; campo que a coleta nao conseguiu ler vem zerado, e nao
 * ausente, porque uma fonte indisponivel no aparelho nao impede o envio do resto.
 */
export interface ModemTelemetryRadioInterface {
    operator: string;
    netStand: string;
    band: string;
    csqPct: number;
    dbm: number;
    simState: string;
}

export interface ModemTelemetryNetworkInterface {
    wanUp: boolean;
    wanIp: string;
    lanIp: string;
    wanUptimeS: number;
    rxBytesWan: number;
    txBytesWan: number;
    rxBytesLan: number;
    txBytesLan: number;
}

export interface ModemTelemetrySystemInterface {
    softVersion: string;
    /** Load de 1 min multiplicado por 100: o agente nao usa ponto flutuante */
    loadAvgX100: number;
    tempC: number;
    memTotalKb: number;
    memAvailableKb: number;
    uptimeS: number;
    agentRssKb: number;
}

export interface ModemTelemetryClientsInterface {
    wifi: number;
    dhcpLeases: number;
}

export interface ModemTelemetryPayloadInterface {
    radio: ModemTelemetryRadioInterface;
    network: ModemTelemetryNetworkInterface;
    system: ModemTelemetrySystemInterface;
    clients: ModemTelemetryClientsInterface;
}

export type ModemTelemetryWriteRequestInterface = ModemIotNotifyInterface<ModemTelemetryPayloadInterface>;
