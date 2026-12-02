/**
 * Modelos de negócio e unidades lógicas do legado — PROPOSTA-IMPORTACAO-LEGADO
 * §2.1 e §6.4.
 *
 * Leitura crua de `MLMODELONEGOCIO ⨝ MLOPERACAO` e de `MLUNIDADELOGICA`: os
 * campos reproduzem as colunas do Delphi, sem tradução. A coerção para
 * `LocalBusinessModel.Condo` (D6 / R10) acontece na fase de análise do ews034,
 * nunca no leitor — o snapshot é imutável (R1).
 */
export interface LegacyBusinessModelInterface {
    /** MLMODELONEGOCIO.IDMODELONEGOCIO — 1 = CONDOMINIO (§2.1) */
    idModeloNegocio: number;
    /** MLOPERACAO.IDMLOPERACAO */
    idMlOperacao: number;
    /** MLMODELONEGOCIO.DSMODELONEGOCIO */
    dsModeloNegocio: string;
    /** MLOPERACAO.DSOPERACAO */
    dsOperacao: string;
    /** MLMODELONEGOCIO.BOXEXCLUSIVO — vira `LocalSettingsInterface.exclusiveBox` (§2.7a) */
    boxExclusivo: number;
    /** MLMODELONEGOCIO.STMODELONEGOCIO — 0 = ATIVO; ≠ 0 gera `BusinessModelInactive` (§5.4) */
    stModeloNegocio: number;
}

/**
 * `MLUNIDADELOGICA` — 1:1 com `MLMODULE`. Unidade lógica sem `MLMODULE`
 * correspondente gera `LogicalUnitWithoutModule` (Warning, §5.4).
 */
export interface LegacyLogicalUnitInterface {
    /** MLUNIDADELOGICA.UUIDUNIDADELOGICA */
    uuidUnidadeLogica: string;
    /** MLUNIDADELOGICA.IDMODELONEGOCIO */
    idModeloNegocio: number;
    /** MLUNIDADELOGICA.IDMODULE */
    idModule: number;
    /** MLMCM.SNMCM do módulo a que a unidade lógica pertence */
    snMcm: string;
    /** MLUNIDADELOGICA.DSUNIDADE */
    dsUnidade: string;
    /** MLUNIDADELOGICA.STUNIDADELOGICA — 0 = ATIVO */
    stUnidadeLogica: number;
    /** MLUNIDADELOGICA.DHATIVACAO — ISO */
    dhAtivacao: string;
}
