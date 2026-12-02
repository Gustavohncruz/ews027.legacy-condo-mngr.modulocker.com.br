import { ConnectionType } from "../device/connection-type.enum";

/**
 * Device com chip cadastrado, publicado pelo ews008 para quem monitora o
 * consumo da rede móvel. Só devices ativos e em `Modem`/`MobileNetwork` com
 * `simcardNumber` preenchido entram na lista.
 */
export interface DeviceSimItem {
    id: string;
    /** Chave numerica do device no schema compartilhado. */
    idx: number;
    serialNumber: string;
    description?: string;
    ownerId?: string;
    connectionType: ConnectionType;
    simcardNumber: string;
    carrier?: string | null;
    carrierAgent?: string | null;
    phoneNumber?: string | null;
    technology?: string | null;
}

export interface DeviceSimListResponse {
    devices: DeviceSimItem[];
}

/**
 * Identidade do chip lida na operadora, devolvida ao ews008 para gravação.
 * Campo ausente não altera o valor atual; `null` limpa.
 */
export interface DeviceSimEnrichItem {
    serialNumber: string;
    carrier?: string | null;
    carrierAgent?: string | null;
    phoneNumber?: string | null;
    technology?: string | null;
}

export interface DeviceSimEnrichRequest {
    devices: DeviceSimEnrichItem[];
}

export interface DeviceSimEnrichResponse {
    updated: number;
}
