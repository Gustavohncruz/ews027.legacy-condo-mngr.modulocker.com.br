import { OtaStepName } from "./ota-step-name.enum";

/**
 * Parametros da etapa. Chaves conhecidas abaixo; o device pode acrescentar
 * outras (a trilha e' append-only e o ews023 persiste o objeto como veio).
 */
export interface OtaStepArgsInterface {
    /** 0..100. Do download em DOWNLOAD_PROGRESS, da gravacao em INSTALL_PROGRESS. */
    percent?: number;
    /** Nome do arquivo em transito (apk ou zip do firmware). */
    file?: string;
    /** Versao alvo da atualizacao. */
    version?: string;
    /** Versao que estava instalada antes — preenchida nos terminais pos-boot. */
    fromVersion?: string;
    /** Causa da falha em DOWNLOAD_ERROR / CHECKSUM_ERROR / ERROR. */
    reason?: string;
    /** Tentativa a que a etapa pertence, contada pelo device. */
    attempt?: number;
    [key: string]: unknown;
}

/**
 * Uma etapa da trilha de atualizacao remota reportada por um device.
 *
 * Canal unico para os tres caminhos: o ews033 encaminha o que chega por MQTT
 * (evo, apk e firmware) e o ews005 encaminha o que chega por rabbit (parque
 * legado Delphi). Os dois usam este mesmo contrato — e' o que torna a trilha
 * uniforme entre dispositivos.
 */
export interface OtaStepRequestInterface {
    /** Serial do device, resolvido pelo servico que encaminha. */
    serialNumber: string;
    /** Lote de atualizacao (campanha) ao qual a etapa pertence. */
    idBatchUpdate: string;
    step: OtaStepName;
    /** Timestamp ISO-8601 do momento em que a etapa ocorreu NO DEVICE. */
    at: string;
    args?: OtaStepArgsInterface;
}

export interface OtaStepResponseInterface {
    ok: boolean;
}
