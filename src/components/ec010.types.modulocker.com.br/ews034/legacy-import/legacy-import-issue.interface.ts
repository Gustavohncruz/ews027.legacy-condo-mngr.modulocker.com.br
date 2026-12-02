/**
 * Pendências da análise — PROPOSTA-IMPORTACAO-LEGADO §5.3 e §5.4.
 *
 * `tbl_019_legacy_import_issue` é a "tabela de cadastros problema": toda
 * pendência tem dono e desfecho (R8), e nenhuma configuração ou cadastro é
 * descartado em silêncio (R9).
 */

/**
 * Severidade — §5.3. Só duas: `Blocker` barra o `confirm`, `Warning` não.
 *
 * A §5.8.1 acrescenta uma terceira categoria de **desfecho** (Blocker
 * *preenchível*, que fecha por revalidação do `targetData`, vs. Blocker *de
 * decisão*), mas isso é desfecho e não severidade — a §5.3 não declara coluna
 * para carregar essa distinção, e nenhuma foi inventada aqui.
 */
export enum LegacyImportSeverity {
    Blocker = 'Blocker',
    Warning = 'Warning',
}

/**
 * Catálogo de regras de análise — §5.4, transcrito na ordem da tabela.
 * A severidade de cada kind está na §5.4 e é decidida pelo analyzer (T3), não
 * pelo tipo: por isso `kind` e `severity` são colunas separadas.
 */
export enum LegacyImportIssueKind {
    /** `MLOWNER.CNPJ` nulo/vazio, ou `MLINSTALL` sem owner — Blocker preenchível */
    CondoCnpjMissing = 'CondoCnpjMissing',
    /** CNPJ preenchido não passa em `isValidCNPJ` — Blocker preenchível */
    CondoCnpjInvalid = 'CondoCnpjInvalid',
    /** `MLINSTALL.IDOWNER` nulo — arrasta CNPJ, razão social e endereço — Blocker preenchível */
    CondoOwnerMissing = 'CondoOwnerMissing',
    /** Já existe `CondoModel` com esse CNPJ e `id` diferente — Blocker preenchível */
    CondoCnpjConflict = 'CondoCnpjConflict',
    /**
     * Já existe `CondoModel` com esse `name` e `id` diferente — Blocker preenchível,
     * dono `CondoItemValidator`, campo `name`, fecha por `PATCH` ao renomear.
     * A comparação é **exata**, ao contrário da de CNPJ: o `UNIQUE(name)` compara
     * byte a byte, então normalizar caixa acusaria conflito onde o `INSERT` passa.
     */
    CondoNameConflict = 'CondoNameConflict',
    /** `CondoModel` com `id = UUIDINSTALL` já existe — reimportação vira update (R3) — Warning */
    CondoAlreadyImported = 'CondoAlreadyImported',
    /** Falta `logradouro`/`numero`/`bairro`/`cidade`/`uf`/`cep` — Blocker preenchível (§5.8.4) */
    AddressIncomplete = 'AddressIncomplete',
    /** `MLUNIDADELOGICA.IDMODELONEGOCIO` ≠ 1 — importa como condomínio de todo jeito (D6/R10) — Warning */
    BusinessModelCoercedToCondo = 'BusinessModelCoercedToCondo',
    /** Módulos do mesmo `MLINSTALL` com modelos diferentes — Warning */
    BusinessModelDivergentAcrossModules = 'BusinessModelDivergentAcrossModules',
    /** `STMODELONEGOCIO` ou `STUNIDADELOGICA` ≠ 0 — Warning */
    BusinessModelInactive = 'BusinessModelInactive',
    /** `MLUNIDADELOGICA.IDMODULE` sem `MLMODULE` correspondente — Warning */
    LogicalUnitWithoutModule = 'LogicalUnitWithoutModule',
    /** Chave fora do de-para da §2.5 — vai as-is, nada se perde (R9) — Warning */
    SettingKeyUnmapped = 'SettingKeyUnmapped',
    /** `draft_settings` ≠ `MLPARAMETROOPERACIONAL` para a mesma chave — Warning */
    SettingDraftDivergence = 'SettingDraftDivergence',
    /** Sem `tbl_010_draft_settings` para o serial — Warning */
    SettingDraftMissing = 'SettingDraftMissing',
    /**
     * Chave com valores diferentes entre MCMs (D7) — Blocker preenchível, dono
     * `SettingItemValidator` (seções `CondoSetting` e `LocalSetting`), campo `value`,
     * fecha por `PATCH`. A decisão de 2026‑08‑06 descartou a eleição automática do
     * valor: é review obrigatório do responsável, que informa o valor correto.
     * Reemite enquanto `sourceData.conflict === true` e `targetData.value` vazio.
     */
    SettingConflictAcrossModulockers = 'SettingConflictAcrossModulockers',
    /** Valor legado não converte para o tipo do campo destino — Warning */
    SettingValueUncastable = 'SettingValueUncastable',
    /** `ORDEM` não é contígua a partir de 1 — Warning */
    UnitKindOrderGap = 'UnitKindOrderGap',
    /** `DSCOMPLEMENTO` não existe em `tbl_013` — Warning */
    UnitKindNoComplementKind = 'UnitKindNoComplementKind',
    /** `MLCOMPLEMENTO.VLCOMPLEMENTO` nulo/vazio — Blocker preenchível */
    UnitValueEmpty = 'UnitValueEmpty',
    /** Dois valores diferem só por espaço/caixa/acento — Warning */
    UnitValueNormalization = 'UnitValueNormalization',
    /**
     * Valor de complemento **em uso pelas unidades** que não consta de
     * `MLMCM_COMPLEMENTOPADRAO` para aquele tipo — Warning (T27).
     *
     * ## Por que não bastava `UnitValueNormalization`
     *
     * São perguntas diferentes, e o gesto que cada uma pede ao operador também.
     * `UnitValueNormalization` diz *"estas duas grafias são o mesmo valor —
     * escolha a canônica"*; esta diz *"este valor não estava no catálogo do
     * legado — confira se é cadastro legítimo ou lixo de digitação"*. Um valor
     * pode disparar **as duas**, e as duas serem verdadeiras.
     *
     * Emitir as duas sob o mesmo kind torna a distinção irrecuperável a
     * jusante: quem lê `tbl_019` — a tela da curadoria, um relatório, uma
     * consulta de auditoria — não tem como saber qual das duas coisas a linha
     * afirma, e a R9 exige que a pendência diga **o que** é. A alternativa
     * (filtrar por seção) esconderia a colisão em vez de resolvê-la, e só
     * funciona enquanto as duas pendências viverem em seções distintas.
     *
     * ## O que a T27 mediu, e que a torna necessária
     *
     * A seção `UnitKindValue` deixou de sair de `MLMCM_COMPLEMENTOPADRAO` e
     * passou a derivar das unidades. No condomínio da validação (`IDINSTALL 67`)
     * o catálogo declara **7** valores de Torre para **11** em uso e **0** de
     * Apto para 83 em uso: três dos quatro valores de torre ausentes (`3`, `4`,
     * `01`) são lixo de digitação, com **uma** unidade cada. Com a fonte antiga
     * eles seriam invisíveis na tela e entrariam na plataforma nova como torres
     * legítimas.
     *
     * **Warning, e não Blocker:** a pipeline medida já tem 3 Blockers, e travar
     * a validação por lixo de digitação de uma unidade é ruído. O operador
     * corrige ou aceita. Tipo **sem nenhum** valor no catálogo não rende
     * pendência — não há contra o que comparar, e avisar ali produziria 325
     * Warnings dizendo que o legado não tinha catálogo.
     */
    UnitValueNotInLegacyDefaults = 'UnitValueNotInLegacyDefaults',
    /** Morador com menos valores que a quantidade de kinds — Blocker preenchível */
    UnitKindCountMismatch = 'UnitKindCountMismatch',
    /** Módulo sem boxes, ou `IDTAMANHOBOX` fora do catálogo de 6 tamanhos — Blocker */
    ModulockerLayoutUnderivable = 'ModulockerLayoutUnderivable',
    /** `MLBOX.IDPARAMETRO` fora de `{1,2,3,7,8,9,10}` — flags entram `false` — Warning */
    BoxParametroUnknown = 'BoxParametroUnknown',
    /** `useTamperMonitor` não tem fonte por box no legado — entra `false` — Warning */
    BoxTamperUnknown = 'BoxTamperUnknown',
    /** `serialNumber` já existe no ews008 com outro `mlGroup` — Blocker */
    ModulockerSerialConflict = 'ModulockerSerialConflict',
    /** `MLUSUARIO.TELEFONE` vazio — guarda defensiva, 0/618 em QA — Blocker preenchível */
    ResidentPhoneMissing = 'ResidentPhoneMissing',
    /** `MLUSUARIO.NMUSUARIO` nulo/vazio — 3 dos 618 usuários de QA — Blocker preenchível */
    ResidentNameMissing = 'ResidentNameMissing',
    /** Dois `MLUSUARIO` com o mesmo `UUIDUSUARIO` — o `legacyId` separa as identidades (§5.7.3) — Warning */
    ResidentLegacyUuidDuplicated = 'ResidentLegacyUuidDuplicated',
    /** Um `IDUSUARIO` resolve para mais de uma unidade — violaria o `UNIQUE (legacyId)` — Blocker */
    ResidentMultipleUnits = 'ResidentMultipleUnits',
    /** Mesmo telefone em ≥2 `MLUSUARIO` — 1 conta + N destinatários; agrupar na tela — Warning */
    ResidentPhoneShared = 'ResidentPhoneShared',
    /** Mesmo nome normalizado na mesma unidade — **não colapsa** (§5.7.4) — Warning */
    ResidentDuplicateName = 'ResidentDuplicateName',
    /** `IDUSUARIODEST` sem `MLUSUARIO` importado — encomenda entra sem destinatário — Warning */
    DeliveryUserUnresolved = 'DeliveryUserUnresolved',
    /** `MLLOCACAO.IDBOX` sem `MLBOX`/tag — `tag` fica `0` — Warning */
    DeliveryBoxUnresolved = 'DeliveryBoxUnresolved',
    /** `IDSTTRANSACAO` sem step no de-para da §5.6.4 — nenhum step é emitido (§5.6.7) — Warning */
    DeliveryStatusUnmapped = 'DeliveryStatusUnmapped',
    /** `MLTRANSACAO` sem `MLLOCACAO` correspondente — encomenda entra sem box/locação — Warning */
    DeliveryWithoutLocacao = 'DeliveryWithoutLocacao',
    /** Trilha de `MLLOGTRANSACAO` com datas fora de ordem — a ordem de `IDLOGTRANSACAO` é preservada (§5.6.3) — Warning */
    DeliveryTrailNonMonotonic = 'DeliveryTrailNonMonotonic',
    /**
     * Duas ou mais encomendas legadas **pendentes do mesmo armário** trazem a
     * mesma `MLTRANSACAO.PSW` — Warning (T22).
     *
     * O domínio de unicidade de `fn_generate_pick_code` é
     * `code + finished = false + mlSN`; a senha legada entra sem passar por ele,
     * porque o trigger não roda para linha que já traz `code`. As duas são
     * legítimas — o armário do Delphi aceita as duas — e **as duas são
     * gravadas**: inventar um desempate que o legado não tem seria trocar um
     * fato por um palpite. O que a R9 exige é que ninguém descubra isso depois,
     * daí a pendência nomeando as encomendas envolvidas.
     *
     * Medido em QA (2026‑08‑07): 78 grupos, 157 transações de 9.322 pendentes.
     */
    DeliveryLegacyCodeCollision = 'DeliveryLegacyCodeCollision',
}

/**
 * Forma de transporte de `tbl_019_legacy_import_issue` (§5.3), sem as relações
 * de entidade (`pipeline`, `item`, `resolvedBy`), que são do modelo do ews034.
 */
export interface LegacyImportIssueInterface {
    kind: LegacyImportIssueKind;
    severity: LegacyImportSeverity;
    /** Campo do `targetData` a que a pendência se refere, quando houver */
    field?: string;
    message: string;
    /** O que o operador informou/decidiu ao fechar a pendência */
    resolution?: Record<string, any>;
    /** ISO */
    resolvedAt?: string;
}
