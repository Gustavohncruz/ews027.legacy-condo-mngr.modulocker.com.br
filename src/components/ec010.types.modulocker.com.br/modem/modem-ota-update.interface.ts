import { ModemProcedureRequestInterface } from "./modem-procedure.interface";

/**
 * `firmware-update-notify` — a ordem que manda o modem se atualizar.
 *
 * Nasce da campanha do ews023 e chega ao aparelho pelo ews033. O agente apenas **aceita** a
 * ordem; quem baixa, confere e troca o binario e' o laco principal dele, uma fatia por tick.
 * O progresso volta pela trilha `ota-step`, nao por esta resposta.
 *
 * Os tres campos obrigatorios sao os que `ota_parse_notify` exige no agente: sem qualquer um
 * deles a ordem e' recusada com 400, sem nova tentativa.
 */
export interface ModemOtaUpdateRequestInterface extends ModemProcedureRequestInterface {
    /** URL do artefato assinado; a assinatura fica em `<url>/sign`. */
    url: string;

    /** Versao alvo. O agente compara com a propria e responde 200 se ja a tem. */
    version: string;

    /**
     * SHA-256 do zip, em 64 caracteres hexadecimais.
     *
     * O agente valida o tamanho antes de aceitar a ordem. E' o unico caminho de notificacao
     * da plataforma que carrega hash -- o `update-apk` nao carrega --, e e' por ele que o
     * aparelho confere o que baixou antes de trocar o binario.
     */
    zipSha256: string;

    /**
     * Campanha que originou a ordem.
     *
     * Desce aqui e volta em toda etapa da trilha: e' o que amarra o progresso ao lote certo
     * quando ha mais de uma campanha para o mesmo serial.
     */
    idBatchUpdate?: string;

    filename?: string;
}

/**
 * O aparelho responde assim que decide, e o `campaign-target.sync.ts` interpreta o codigo:
 * 201 e' ordem aceita, 200 e' "ja tenho essa versao" (idempotente, vira SUCCESS na campanha),
 * 400 e' erro permanente e 500 e' recusa temporaria, que sera retentada.
 */
export interface ModemOtaUpdateResultInterface {
    accepted: boolean;

    /** Versao que o aparelho tem agora, para o caso de ele ja estar atualizado. */
    currentVersion?: string;
}
