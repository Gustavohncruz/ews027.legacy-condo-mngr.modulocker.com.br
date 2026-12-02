import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";

/**
 * Frame de tela do Argus, como o device o envia por MQTT.
 *
 * Espelha o `ArgusFrame` do ews033 (`services/argus/argus.service.ts`) e o
 * payload do device (`remote-procedures/procedures/argus-frame`). Ao contrário
 * de evento e reserva, o frame é EFÊMERO: não é trace, não tem chave de
 * idempotência e frame atrasado não vale nada.
 *
 * Ele NÃO passa pelo barramento na chegada: o ews033 recebe do broker e guarda
 * no Redis com TTL curto. O ews008 lê o último frame quando o painel pede
 * (`mlsw-argus-frame-read`).
 */
export interface MlswArgusFramePayloadInterface {
    /** "jpeg" */
    format: string;
    /** largura em pixels do frame já escalado */
    w: number;
    /** altura em pixels do frame já escalado */
    h: number;
    /** contador monotônico do device */
    seq: number;
    /** JPEG em base64, sem prefixo data-uri */
    image: string;
}

/** Frame como o ews033 o devolve: o do device mais o carimbo de chegada */
export interface MlswArgusFrameInterface extends MlswArgusFramePayloadInterface {
    /** epoch ms em que o ews033 recebeu o frame — diz de quando é a imagem */
    receivedAt: number;
}

/** `mlsw-argus-frame-read`: o ews008 puxa o último frame do cache do ews033 */
export interface MlswArgusFrameReadRequestInterface extends MlswProcedureRequestInterface {
}

/** `frame` é `null` quando não há frame recente (TTL vencido ou painel desligado) */
export interface MlswArgusFrameReadResultInterface {
    frame: MlswArgusFrameInterface | null;
}

/** `mlsw-argus-control`: liga/desliga o espelhamento no device */
export interface MlswArgusControlRequestInterface extends MlswProcedureRequestInterface {
    enabled: boolean;
}

export interface MlswArgusControlResultInterface {
    enabled: boolean;
}

/** `mlsw-argus-input`: injeta um toque na coordenada normalizada (0..1) */
export interface MlswArgusInputRequestInterface extends MlswProcedureRequestInterface {
    x: number;
    y: number;
}

export interface MlswArgusInputResultInterface {
    injected: boolean;
}
