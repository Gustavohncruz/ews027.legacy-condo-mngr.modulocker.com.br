import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
import { MlswIotNotifyInterface } from "./mlsw-iot-notify.interface";

/**
 * Download da configuração — CONTRATO_MLSW §3.3 (`mlsw-modules-read`).
 *
 * Único ponto em que o device pede algo ao servidor. A resposta NUNCA é
 * pré-requisito para operar: sem rede o equipamento segue com a última
 * configuração que baixou.
 */
export interface MlswModulesReadPayloadInterface {
    serialNumber: string;
    /** versão aplicada no equipamento, ou 0 se nunca baixou */
    currentVersion: number;
}

export type MlswModulesReadRequestInterface = MlswIotNotifyInterface<MlswModulesReadPayloadInterface>;

export interface MlswModuleBoxInterface {
    tag: number;
    slot: number;
    size: number;
}

export interface MlswModuleInterface {
    index: number;
    bridge: number;
    template: string;
    boxes: MlswModuleBoxInterface[];
}

/**
 * Configuração devolvida ao device. `null` quando não há versão mais nova —
 * o remote-procedure responde 204 NoContent nesse caso.
 */
export interface MlswModulesReadResultInterface {
    version: number;
    modules: MlswModuleInterface[];
}

/**
 * `mlsw-modules-write` — device-procedure que empurra a grade ao equipamento
 * (CONTRATO_MLSW §2.7).
 *
 * Acrescentado pela decisão do usuário de a configuração de boxes ser escrita
 * **uma vez só**: o download acontece na tela de provisionamento e, depois
 * disso, quem escreve é o backoffice por aqui. O device recusa com 400 quando já
 * tem grade — para reconfigurar, alguém apaga a configuração no equipamento,
 * com confirmação.
 */
export interface MlswModulesWriteRequestInterface extends MlswProcedureRequestInterface {
    version: number;
    modules: MlswModuleInterface[];
}

/** Quantos boxes a grade aplicada descreve. */
export interface MlswModulesWriteResultInterface {
    boxes: number;
}
