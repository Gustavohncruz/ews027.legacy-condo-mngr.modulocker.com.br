/**
 * Leitura em lote dos draft-settings gravados — PROPOSTA-IMPORTACAO-LEGADO §6.2
 * (T15).
 *
 * Payload e retorno do pattern `bus-draft-settings-read-by-serials`.
 *
 * **Leitura de banco, não do device.** Os patterns existentes
 * `update-ml-draftsettings` e `read-ml-draftsettings` disparam ação Atrio contra
 * o Modulocker físico e falham com o armário offline — inadequados para uma
 * análise em lote. Este pattern lê `tbl_010_draft_settings` direto, via
 * `mlLegacy.mlSerialNumber`.
 */
export interface LegacyDraftSettingsReadRequestInterface {
    serialNumbers: string[];
}

export interface LegacyDraftSettingsReadItemInterface {
    /** `mlLegacy.mlSerialNumber` — o serial legado do Modulocker */
    serialNumber: string;
    /** `tbl_010_draft_settings.code` */
    code: string;
    setting: Record<string, any>;
}
