import { MlswIotNotifyInterface } from "./mlsw-iot-notify.interface";

/**
 * Reporte de configuração — CONTRATO_MLSW §3.4 (`mlsw-modules-report`).
 *
 * É ESTADO, não acontecimento: o inventário consolidado do que o equipamento
 * encontrou no barramento. As oscilações individuais são eventos (§5.1); o
 * backend não reconstrói inventário a partir de evento nem histórico a partir
 * de reporte.
 */
export interface MlswReportDriverInterface {
    slot: number;
    tag: number;
    enrolled: boolean;
    online: boolean;
    size: number;
    tampered: boolean;
}

export interface MlswReportBridgeInterface {
    address: number;
    enrolled: boolean;
    online: boolean;
    isHdmi: boolean;
    drivers: MlswReportDriverInterface[];
}

export interface MlswModulesReportPayloadInterface {
    /** ISO-8601 UTC, momento da fotografia no device */
    at: string;
    configVersion: number;
    bridges: MlswReportBridgeInterface[];
}

export type MlswModulesReportRequestInterface = MlswIotNotifyInterface<MlswModulesReportPayloadInterface>;
