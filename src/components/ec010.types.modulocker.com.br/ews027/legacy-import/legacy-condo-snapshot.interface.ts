import {
    LegacyBusinessModelInterface,
    LegacyLogicalUnitInterface,
} from "./legacy-business-model.interface";
import {
    LegacySnapshotDraftSettingInterface,
    LegacySnapshotSettingsInterface,
} from "./legacy-settings.interface";

/**
 * `LegacyCondoSnapshotInterface` — PROPOSTA-IMPORTACAO-LEGADO §6.4.
 *
 * Retorno do pattern `bus-legacy-import-condo-snapshot` (§6.1). É a leitura
 * completa e **crua** de um `MLINSTALL` do Delphi: os nomes dos campos seguem as
 * colunas legadas, sem de-para. O snapshot é gravado em
 * `tbl_017_legacy_import_pipeline.snapshot` e **nunca é reescrito** (R1) — toda
 * tradução vive no `targetData` dos itens de resolução (§5.2).
 *
 * Datas trafegam como string ISO (o snapshot é jsonb), no mesmo molde de
 * `readAt` e de `LocalSettingsInterface.activatedAt` (§2.7a).
 */

/** `MLENDERECO` do `MLOWNER`. Campo em falta gera `AddressIncomplete` (§5.4/§5.8.4) */
export interface LegacyCondoAddressInterface {
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cep: string;
    cidade: string;
    uf: string;
}

/** `MLINSTALL` ⨝ `MLOWNER` */
export interface LegacyCondoHeaderInterface {
    /** MLINSTALL.UUIDINSTALL — chave natural do condomínio (R3) */
    uuidInstall: string;
    /** MLINSTALL.IDSITE */
    idSite: string;
    /** MLINSTALL.DSINSTALL */
    description: string;
    /** MLOWNER.CNPJ — ausente gera `CondoCnpjMissing` (Blocker preenchível, §5.8) */
    cnpj: string;
    /** MLOWNER.RAZAOSOCIAL */
    razaoSocial: string;
    endereco: LegacyCondoAddressInterface;
}

/** `MLTIPOCOMPLEMENTO` — os níveis da unidade habitacional (§1.3) */
export interface LegacyUnitKindInterface {
    uuidTipoComplemento: string;
    dsComplemento: string;
    /** ORDEM — não contígua a partir de 1 gera `UnitKindOrderGap` (§5.4) */
    ordem: number;
}

/** `MLMCM_COMPLEMENTOPADRAO` — valores padrão por Modulocker */
export interface LegacyUnitValueInterface {
    snMcm: string;
    uuidTipoComplemento: string;
    /**
     * Valor padrão do complemento.
     *
     * **Vazio não é pendência.** Decisão do dono do produto em 2026‑08‑06:
     * `MLMCM_COMPLEMENTOPADRAO` é opcional — só os *tipos* de complemento são
     * obrigatórios. Os valores são preenchidos e reaproveitados a partir dos
     * complementos dos moradores do condomínio em migração.
     *
     * A versão anterior deste comentário mandava emitir `UnitValueEmpty`
     * (Blocker) aqui. Isso **travaria a pipeline**: o kind é preenchível e a
     * seção `UnitKindValue` não tem validador, então a pendência não fecharia
     * por revalidação nem por `POST /issues/:id/resolve`. O `UnitValueEmpty` da
     * §5.4 é do complemento **do endereço do morador** (`MLCOMPLEMENTO`), seção
     * `Unit`.
     */
    vlComplemento: string;
    ordem: number;
}

/**
 * `MLBOX` — geometria + `IDPARAMETRO`. O ews027 entrega o layout cru; quem
 * deriva o template é o ews008 (§1.6.5).
 */
export interface LegacyBoxInterface {
    idBox: number;
    /** MLBOX.TAG — 255/65535 identificam o box de HMI (§1.6.5) */
    tag: number;
    /** MLBOX.NUMERO — == MLTEMPLATEBOXDETAIL.ORDEM em 269/269 (§1.6.5) */
    numero: number;
    linha: number;
    coluna: number;
    /** MLTAMANHOBOX.DESCRICAO — P | M | G | GG | C | XG */
    tamanho: string;
    /** MLBOX.SITUACAO */
    situacao: number;
    /**
     * MLBOX.IDPARAMETRO — decodifica cadeirante/reserva/térmico (§1.6.6).
     * Vira configuração do box em `tbl_503`, **não** do template. Valor fora de
     * `{1,2,3,7,8,9,10}` gera `BoxParametroUnknown` (Warning, §5.4).
     */
    idParametro: number;
}

/** `MLMODULE` */
export interface LegacyModuleInterface {
    idModule: number;
    /** MLMODULE.NRORDER — 1-based; vira o `address` do módulo (§1.6.5) */
    nrOrder: number;
    snModule: string;
    /** MLMODULE.IDTEMPLATEBOX */
    idTemplateBox: number;
    /** MLTEMPLATEBOX.SKU */
    skuTemplateBox: string;
    /** MLTEMPLATEBOX.DSTEMPLATEBOX */
    dsTemplateBox: string;
    boxes: LegacyBoxInterface[];
}

/**
 * `MLMCM`. Nomeado `…McmSnapshot…` — e não `LegacyModulockerInterface` — porque
 * esse símbolo já existe em `legacy-modulocker/legacy-modulocker.interface.ts`
 * com outro contrato. §1.6.5 da proposta usa exatamente este nome.
 */
export interface LegacyMcmSnapshotInterface {
    snMcm: string;
    uuidMcm: string;
    dsMcm: string;
    /** MLMCM.STMCM */
    stMcm: number;
    /** MLMCM.CAHTAVALIDITYMIN */
    cahtaValidityMin: number;
    /** MLMCM.APROVACAOAUTOMATICA */
    aprovacaoAutomatica: number;
    /** MLMCM.FLBLOCKCADEIRANTE */
    flBlockCadeirante: number;
    /** MLMCM.ENABLEOFFLINEPICKUP */
    enableOfflinePickup: number;
    /** MLMCM.ISBROKER_MODULOCKER */
    isBrokerModulocker: number;
    /** MLMCM.TECNOLOGIACOMUNICACAO */
    tecnologiaComunicacao: number;
    /** MLMCM.VERSAOTABLET */
    versaoTablet: string;
    /** MLMCM.ETIQUETAMCM */
    etiquetaMcm: string;
    /** MLMCM.DHATIVACAO — ISO */
    dhAtivacao: string;
    /** MLMCM.MANAGEMENTNODEJS — "apenas aplicativo" (§6.1, T8) */
    managementnodejs: number;
    /** MLMCM.ISUPGRADED */
    isUpgraded: number;
    modules: LegacyModuleInterface[];
}

/** `MLCOMPLEMENTO` do vínculo — os valores que resolvem a unidade (§1.3) */
export interface LegacyResidentComplementInterface {
    uuidTipoComplemento: string;
    vlComplemento: string;
    ordem: number;
}

/** `MLGRUPOUSUARIO_MLUSUARIO` ⨝ `MLUSUARIO_MLENDERECO` */
export interface LegacyResidentBondInterface {
    snMcm: string;
    /** MLGRUPOUSUARIO_MLUSUARIO.STUSUARIO — 0=Active … 5=Denied (§1.4) */
    stUsuario: number;
    /** MLGRUPOUSUARIO_MLUSUARIO.FLUSERADM */
    flUserAdm: number;
    complementos: LegacyResidentComplementInterface[];
}

/** `MLUSUARIO` */
export interface LegacyResidentInterface {
    /**
     * `MLUSUARIO.IDUSUARIO` — **a chave de idempotência do morador** (§5.7).
     *
     * É a única chave por usuário confiável no legado: `int NOT NULL`, com
     * 618 valores distintos em 618 usuários de QA. Destino:
     * `tbl_014_resident_alias.legacyId`, a coluna que o T17 criou exatamente
     * para isto — `nullable`, única quando preenchida.
     *
     * **Sem este campo a R3 não se sustenta:** reimportar o mesmo condomínio
     * criaria moradores duplicados em vez de reconhecer os existentes, porque
     * não haveria por onde correlacionar. O `uuidUsuario` abaixo não serve como
     * substituto — ver a nota dele.
     */
    idUsuario: number;
    /**
     * `MLUSUARIO.UUIDUSUARIO` — **não é único** no legado (§5.7.3).
     *
     * 618 usuários de QA têm apenas 616 UUIDs distintos. Não use como chave de
     * correlação nem como `legacyRef` de item: `tbl_018` tem
     * `UNIQUE (pipeline, section, legacyRef)` e a análise estouraria já na
     * primeira execução real. Serve como identificador do destinatário
     * (`resident_alias.id`), que é o papel que ele tem no destino.
     */
    uuidUsuario: string;
    /** Vazio gera `ResidentNameMissing` (Blocker, §5.4) */
    nmUsuario: string;
    /** Vazio gera `ResidentPhoneMissing` (Blocker, §5.4) */
    telefone: string;
    guid: string;
    token: string;
    appVersion: string;
    systemOp: string;
    /**
     * `MLUSUARIO.IDSTAPP` — 1 pendente de instalação, 2 ativo, 3 bloqueado
     * (`MLSTAPP`). Opcional porque snapshot anterior a este campo não o traz.
     */
    idStApp?: number;
    /** MLUSUARIO.FLCADEIRANTE */
    flCadeirante: number;
    /** MLUSUARIO.FLRECEIVEINCOMMONBOXES */
    flReceiveInCommonBoxes: number;
    vinculos: LegacyResidentBondInterface[];
}

export interface LegacySnapshotStatsInterface {
    deliveriesTotal: number;
    deliveriesPending: number;
    /** ISO */
    lastTransactionAt: string;
}

export interface LegacyCondoSnapshotInterface {
    condo: LegacyCondoHeaderInterface;
    /** `MLTIPOCOMPLEMENTO` */
    unitKinds: LegacyUnitKindInterface[];
    /** `MLMCM_COMPLEMENTOPADRAO` */
    unitValues: LegacyUnitValueInterface[];
    modulockers: LegacyMcmSnapshotInterface[];

    // ---- §2 ----
    /** `MLMODELONEGOCIO` ⨝ `MLOPERACAO` */
    businessModels: LegacyBusinessModelInterface[];
    /** `MLUNIDADELOGICA` */
    logicalUnits: LegacyLogicalUnitInterface[];
    settings: LegacySnapshotSettingsInterface;
    /** ews005 — §6.2 */
    draftSettings: LegacySnapshotDraftSettingInterface[];

    residents: LegacyResidentInterface[];
    stats: LegacySnapshotStatsInterface;
    /** ISO — carimbo do snapshot (R1) */
    readAt: string;
}
