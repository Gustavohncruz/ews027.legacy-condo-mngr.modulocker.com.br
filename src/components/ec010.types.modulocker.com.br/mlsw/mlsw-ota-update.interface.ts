import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";

/**
 * `mlsw-ota-update` — device-procedure que manda o equipamento se atualizar.
 *
 * É a ordem de atualização remota do app do guarda-volumes, disparada pela
 * campanha do ews023. O equipamento baixa, confere a assinatura, instala e
 * reporta cada etapa de volta pelo serviço `ota-step`.
 *
 * O `idBatchUpdate` desce aqui e volta em toda etapa da trilha: é o que amarra
 * o progresso ao lote certo quando há mais de uma campanha para o mesmo serial.
 * Sem ele o ews023 recusa as etapas, então não é opcional.
 */
export interface MlswOtaUpdateRequestInterface extends MlswProcedureRequestInterface {
    /** Campanha que originou a ordem. */
    idBatchUpdate: string;
    /** URL do artefato assinado; a assinatura fica em `<url>/sign`. */
    url: string;
    filename: string;
    /** Versão alvo. Vazia dispensa a validação anti-downgrade no device. */
    version?: string;
    /** Epoch (ms) a partir do qual pode baixar. Ausente ou 0 = imediato. */
    scheduledAt?: number;
    headers?: Record<string, string>;
}

/**
 * O device responde 202 Accepted com o que agendou — e só então começa o
 * ciclo. `scheduledAt` volta ecoado porque o equipamento pode ter arredondado
 * o instante para o próprio relógio.
 */
export interface MlswOtaUpdateResultInterface {
    scheduled: boolean;
    filename: string;
    scheduledAt: number;
}
