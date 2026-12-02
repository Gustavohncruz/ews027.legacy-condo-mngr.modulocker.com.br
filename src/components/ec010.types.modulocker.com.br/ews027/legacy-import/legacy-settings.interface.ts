/**
 * Fontes de configuração do legado — PROPOSTA-IMPORTACAO-LEGADO §2.3 e §6.4.
 *
 * As três fontes chegam no snapshot **as-is**, chave a chave. O roteamento
 * (§2.4) e o de-para (§2.5) são responsabilidade da fase de análise do ews034;
 * chave fora do de-para gera `SettingKeyUnmapped` (Warning) e segue para o
 * destino sem tipagem — nada é descartado em silêncio (R9).
 */

/** `MLPARAMETROOPERACIONAL` — 141 chaves em QA */
export interface LegacyOperationalSettingInterface {
    /** MLMCM.SNMCM a que a chave pertence */
    snMcm: string;
    chave: string;
    valor: string;
}

/** `MLMCMPARAMETER` — 10 chaves em QA */
export interface LegacyMcmSettingInterface {
    /** MLMCM.SNMCM a que a chave pertence */
    snMcm: string;
    chave: string;
    valor: string;
}

export interface LegacySnapshotSettingsInterface {
    operational: LegacyOperationalSettingInterface[];
    mcm: LegacyMcmSettingInterface[];
}

/**
 * `tbl_010_draft_settings` do ews005, lido por serial (§6.2) e embutido no
 * snapshot. Divergência contra `MLPARAMETROOPERACIONAL` gera
 * `SettingDraftDivergence`; ausência gera `SettingDraftMissing` (§5.4).
 */
export interface LegacySnapshotDraftSettingInterface {
    /** MLMCM.SNMCM — no snapshot a chave é o serial legado */
    snMcm: string;
    /** `tbl_010_draft_settings.code` */
    code: string;
    setting: Record<string, any>;
}
