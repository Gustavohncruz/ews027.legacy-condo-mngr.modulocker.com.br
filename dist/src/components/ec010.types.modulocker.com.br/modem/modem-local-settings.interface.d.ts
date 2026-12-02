import { ModemIotNotifyInterface } from "./modem-iot-notify.interface";
export interface ModemLocalReservationInterface {
    mac: string;
    ip: string;
    name?: string;
}
export interface ModemLocalLanInterface {
    ip: string;
    mask: string;
    dhcpEnabled: boolean;
    dhcpStart: string;
    dhcpEnd: string;
    leaseHours: number;
    dns1: string;
    dns2: string;
    reservations: ModemLocalReservationInterface[];
}
export interface ModemLocalApnInterface {
    apn: string;
    auth: string;
    user?: string;
    password?: string;
}
export interface ModemLocalWifiInterface {
    ssid: string;
    password: string;
}
export interface ModemLocalSettingsPayloadInterface {
    lan?: ModemLocalLanInterface;
    apn?: ModemLocalApnInterface;
    wifi?: ModemLocalWifiInterface;
    agent?: Record<string, string>;
    changedBy?: string;
}
export type ModemLocalSettingsWriteRequestInterface = ModemIotNotifyInterface<ModemLocalSettingsPayloadInterface>;
