/**
 * Listagem de condomínios do legado — PROPOSTA-IMPORTACAO-LEGADO §6.1.
 *
 * Payload e item do pattern `bus-legacy-import-condo-list`. O retorno viaja
 * dentro de um `QueryFormaterInterface` (`condo-admin/query-result.interface`),
 * como já fazem `condo-info-list` e `modulocker-info-list`.
 */

export type LegacyCondoListStatusFilter = 'active' | 'inactive' | 'all';

export interface LegacyCondoListRequestInterface {
    /** Filtro no molde de `LegacyCondoFilter` (ec016 `legacy-condo/types`) */
    where: any;
    offset: number;
    limit: number;
    /** Ausente = comportamento padrão do leitor; §6.1 não declara o default */
    status?: LegacyCondoListStatusFilter;
}

export interface LegacyCondoListItemInterface {
    /** MLINSTALL.UUIDINSTALL */
    id: string;
    /** MLINSTALL.IDSITE */
    site: string;
    /** MLINSTALL.DSINSTALL */
    description: string;
    /** MLOWNER.CNPJ — pode vir vazio (§5.8.2: 1 dos 11 installs de QA não tem owner) */
    cnpj: string;
    /** MLOWNER.RAZAOSOCIAL */
    razaoSocial: string;
    /** Total de `MLMCM` do install */
    mcmCount: number;
    /** Total de `MLUSUARIO` do install */
    userCount: number;
    /** `MLMCM` com `STMCM` ativo */
    activeMcmCount: number;
    /** MLMODELONEGOCIO.IDMODELONEGOCIO predominante no install (§2.1) */
    businessModel: number;
    /** ISO */
    lastTransactionAt: string;
}
