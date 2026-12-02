import { ModemIotNotifyInterface } from "./modem-iot-notify.interface";

/**
 * O que alguem alterou na pagina local do modem (`modem-local-settings`).
 *
 * O aparelho aplica primeiro e reporta depois: a pagina funciona sem a nuvem, e o
 * reporte e o que mantem o cadastro igual ao aparelho. Cada grupo so vem quando foi
 * salvo; grupo ausente nao foi tocado e nao deve ser zerado.
 *
 * As senhas de Wi-Fi e de APN vem em claro, dentro do MQTT com TLS, pelo mesmo motivo
 * que a plataforma as guarda: e dela que o Devops le a senha da rede em campo. Sem o
 * valor novo, a tela mostraria uma senha que o aparelho nao aceita mais.
 */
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
    /** `none`, `pap` ou `chap`, como o `4gauth` do painel (0, 1 e 2). */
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
    /** Parametros do agente, as mesmas chaves do catalogo do ews045. */
    agent?: Record<string, string>;
    /** Usuario da pagina local que salvou. */
    changedBy?: string;
}

export type ModemLocalSettingsWriteRequestInterface = ModemIotNotifyInterface<ModemLocalSettingsPayloadInterface>;
