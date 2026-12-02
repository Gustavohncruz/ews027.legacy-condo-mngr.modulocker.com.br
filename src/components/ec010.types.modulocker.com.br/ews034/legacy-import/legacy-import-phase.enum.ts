/**
 * Fase da pipeline de importação — PROPOSTA-IMPORTACAO-LEGADO §5.1.
 *
 * Coluna `phase` de `tbl_017_legacy_import_pipeline` (`enumName:
 * 'LegacyImportPhase'`, default `Analyzing`). Mapeia 1:1 as fases pedidas:
 * Analisando, Aguardando armário, Aguardando operador, Aplicando, Aplicada, Erro.
 *
 * - `Analyzing`       — a análise está lendo o legado e montando o snapshot (R1).
 * - `WaitingDevice`   — ao menos um Modulocker do condomínio não respondeu ao
 *   `requestReadDraftSettings` durante a análise; a pipeline pausa (não falha)
 *   até um `POST /legacy-import/pipelines/:id/resume` (§2.6.1). Distinta de
 *   `Error`: não há defeito a investigar, só insumo que falta.
 * - `WaitingOperator` — a análise terminou e aguarda curadoria humana.
 * - `Applying`        — os appliers estão gravando nos destinos.
 * - `Applied`         — importação concluída.
 * - `Error`           — falha a investigar, retomada por `/retry`.
 *
 * Valores string porque o índice único parcial da §5.1 compara o enum com um
 * literal: `(legacyCondoId)` onde `phase <> 'Applied'` — que é o que impede duas
 * pipelines abertas para o mesmo condomínio.
 */
export enum LegacyImportPhase {
    Analyzing = 'Analyzing',
    WaitingDevice = 'WaitingDevice',
    WaitingOperator = 'WaitingOperator',
    Applying = 'Applying',
    Applied = 'Applied',
    Error = 'Error',
}
