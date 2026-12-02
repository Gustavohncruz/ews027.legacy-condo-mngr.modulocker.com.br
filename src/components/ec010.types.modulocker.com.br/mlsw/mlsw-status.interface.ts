import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";

/**
 * `mlsw-status-read` — CONTRATO_MLSW §4. É o que o Painel de Controle consome.
 */

/** Seções pedidas; ausente ou `["all"]` devolve tudo (§2.1) */
export type MlswStatusSection = 'all' | 'boxes' | 'bridges' | 'power' | 'build' | 'network';

export interface MlswStatusReadRequestInterface extends MlswProcedureRequestInterface {
    sections?: MlswStatusSection[];
}

/** Reserva ativa no box. A senha do usuário final não entra aqui (§4). */
export interface MlswStatusBoxRentInterface {
    id: string;
    userDoc: string;
    startedAt: string;
}

/**
 * Estado do box em uma palavra (§4). A ordem importa: box sem driver registrado
 * não tem estado de uso. Violação não entra na lista porque o device não guarda
 * esse estado por box — o tamper só existe como notificação.
 */
export type MlswBoxState = 'unenrolled' | 'available' | 'rented' | 'out_of_service';

export interface MlswStatusBoxInterface {
    tag: number;
    bridge: number;
    slot: number;
    /** box não registrado aparece na resposta, com `enrolled: false` */
    enrolled: boolean;
    size: number;
    doorClosed: boolean;
    state: MlswBoxState;
    /** box fora de serviço vem `occupied: true` com `rent: null` */
    occupied: boolean;
    rent: MlswStatusBoxRentInterface | null;
}

export interface MlswStatusBridgeInterface {
    address: number;
    enrolled: boolean;
    online: boolean;
    isHdmi: boolean;
}

export interface MlswStatusPowerInterface {
    ac: boolean;
    battery: boolean;
}

export interface MlswStatusBuildInterface {
    appVersion: string;
    androidVersion: string;
    env: string;
}

export interface MlswStatusNetworkInterface {
    ip: string;
    mode: string;
}

/** Seção ausente quando o request pediu seleção parcial. */
export interface MlswStatusResultInterface {
    /** ISO-8601 UTC, momento da leitura no device */
    at: string;
    boxes?: MlswStatusBoxInterface[];
    bridges?: MlswStatusBridgeInterface[];
    power?: MlswStatusPowerInterface;
    build?: MlswStatusBuildInterface;
    network?: MlswStatusNetworkInterface;
}
