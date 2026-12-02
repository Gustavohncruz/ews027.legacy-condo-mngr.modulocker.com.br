/**
 * `tbl_001_local_settings` do ews033 — PROPOSTA-IMPORTACAO-LEGADO §2.7 (a), T13.
 *
 * A interface tipada da tabela, hoje vazia no ews033. É onde o modelo de negócio
 * de origem sobrevive à coerção de D6/R10: a importação grava sempre
 * `businessModel = Condo`, mas `legacyBusinessModelId`/`legacyOperationId`
 * preservam o que o legado dizia — nada se perde em silêncio (R9).
 */
export enum LocalBusinessModel {
    /** MLMODELONEGOCIO 1 — `MlGroupType.Condo` */
    Condo = 0,
    /** MLMODELONEGOCIO 2/5 — não usado pela importação (D6) */
    SelfStorage = 1,
    /** MLMODELONEGOCIO 3 — não usado pela importação (D6) */
    ThirdParty = 2,
}
// D6: a importação grava SEMPRE businessModel = Condo, qualquer que seja o
// modelo de origem (§2.1). Os outros valores existem para o ews033 poder
// representar locais não-condomínio criados por outros fluxos.

/** `MLUNIDADELOGICA` (1:1 com `MLMODULE`) */
export interface LocalSettingsLogicalUnitInterface {
    /** UUIDUNIDADELOGICA */
    uuid: string;
    /** DSUNIDADE */
    description: string;
    /** MCM do módulo */
    serialNumber: string;
    /** `DeviceModuleModel.code` */
    moduleCode: string;
    businessModel: LocalBusinessModel;
    /** STUNIDADELOGICA */
    status: number;
    /** DHATIVACAO */
    activatedAt?: string;
}

/** Procedência da importação — permite auditar de qual pipeline o local veio */
export interface LocalSettingsImportedFromInterface {
    legacyCondoId: string;
    pipelineId: string;
    at: string;
}

export interface LocalSettingsInterface {
    businessModel: LocalBusinessModel;
    /** MLMODELONEGOCIO.IDMODELONEGOCIO */
    legacyBusinessModelId?: number;
    /** MLOPERACAO.IDMLOPERACAO */
    legacyOperationId?: number;
    /** MLMODELONEGOCIO.BOXEXCLUSIVO */
    exclusiveBox: boolean;
    /** CONTACTPHONE */
    contactPhone?: string;
    /** ENTREGADOR */
    delivererKind?: number;
    /** REGULARDELIVERYMODE */
    regularDeliveryMode?: number;
    logicalUnits: LocalSettingsLogicalUnitInterface[];
    importedFrom?: LocalSettingsImportedFromInterface;
}
