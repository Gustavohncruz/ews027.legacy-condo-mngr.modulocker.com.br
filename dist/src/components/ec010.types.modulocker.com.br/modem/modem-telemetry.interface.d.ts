import { ModemIotNotifyInterface } from "./modem-iot-notify.interface";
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
