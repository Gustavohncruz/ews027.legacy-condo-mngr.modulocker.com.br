# T3 — ews034: fase de análise (analyzers, rules, roteamento de configuração, syncable)

| | |
|---|---|
| **Serviço** | `ews034.condo.modulocker.com.br` |
| **Modelo** | `opus` — é o coração da curadoria: 30+ regras de divergência, roteamento de 151 chaves e a dedup de unidade habitacional (§1.3), a regra mais delicada da importação |
| **Revisor** | `fable` |
| **Onda** | W3 |
| **Depende de** | T1, T2, T15 |
| **Bloqueia** | T6 |
| **Status** | 🔒 **bloqueada pelo D7** — ver abaixo |
| **Proposta** | §1.3 (dedup de unidade), §2.4–§2.6 (roteamento), §3 (R1, R2, R9), §5.4 (catálogo de issues), §5.5 (counters), §7.1/T3 |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Portão aberto — D7

A tabela de roteamento precisa decidir o que fazer quando uma chave de escopo **condo** tem valores diferentes entre os MCMs do mesmo condomínio (em QA, `BLOCK RENEW TRANSACTION` já tem 2 valores distintos entre 9 MCMs). O condomínio tem **um** valor só.

**Default proposto, aguardando confirmação:** vence o valor do MCM **ativado mais recentemente** (`MLMCM.DHATIVACAO`), e emite-se `SettingConflictAcrossModulockers` (**Warning**) para o operador revisar.

**Não comece o `SETTING_ROUTING` sem a resposta.** O resto da task (analyzers de condo, unidade, morador, modulocker) não depende do D7 e pode ser adiantado — mas o `SettingAnalyzer` fica por último.

---

## Worktree

```bash
SVC=/home/devel/core/ews034.condo.modulocker.com.br
WT=/home/devel/core/wt-ews034-import-analyze
BR=feat/import-legado-analyze-ews034

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Arquivos novos

```
src/application/services/legacy-import/analyzers/abstract-section.analyzer.ts
src/application/services/legacy-import/analyzers/{condo,condo-setting,unit-kind,unit,modulocker,local-setting,resident,delivery}.analyzer.ts
src/application/services/legacy-import/settings/setting-routing.ts        # tabela da §2.5
src/application/services/legacy-import/settings/business-model.mapper.ts  # tabela da §2.1
src/application/services/legacy-import/rules/*.rule.ts                    # uma por linha da §5.4
src/application/services/legacy-import/mappers/legacy-{condo,unit,resident,delivery}.mapper.ts
src/application/sync-services/legacy-import/legacy-import-analyze.service.ts
```

**Nenhum arquivo existente é alterado.** Se o módulo novo precisar ser registrado, isso é Exceção A e deve ser declarado no PR.

---

## Padrões (§4)

```ts
export interface ISectionAnalyzer {
    readonly section: LegacyImportSection;
    analyze(ctx: AnalyzeContext): Promise<{ items:  Partial<LegacyImportItemModel>[];
                                            issues: Partial<LegacyImportIssueModel>[] }>;
}

@Injectable()
@SyncableProvider({ name: 'LegacyImportAnalyze', attempts: 3, nextTouchMinutes: 1 })
export class LegacyImportAnalyzeService implements ISyncableProvider {
    async execute(entity: SyncableModel): Promise<ISyncableResult> { /* … */ }
}
```

- **Strategy + Template Method** — `AbstractSectionAnalyzer` com hook `analyze()`, uma implementação por seção
- **Specification** — cada regra da §5.4 é uma classe `ImportRule<T>` com `check(ctx): Issue[]`, registrada por DI multi-provider
- **Registry** — `SETTING_ROUTING: Record<string, { scope: 'device'|'local'|'condo', field?: string, cast: ... }>` alimentado pela §2.5
- **ec020.syncable** — retry, `attempts`, `Exhausted`, jornada por item na `tbl_902`

---

## Fluxo

`phase = Analyzing`
→ snapshot via bus do ews027 (`bus-legacy-import-condo-snapshot`, T1)
→ draft-settings via bus do ews005 (`bus-draft-settings-read-by-serials`, T15), unificados no mesmo snapshot
→ **grava `snapshot` em `jsonb` (R1 — imutável; toda reanálise parte dele, nunca de nova leitura)**
→ roda os analyzers na ordem da §5.4
→ grava `items` + `issues` **em transação**
→ `phase = WaitingOperator` (**sempre** exige confirmação humana)
→ `analyzedAt`
→ retorna `items[]` para a jornada da `tbl_902`

---

## Pontos de risco — o que decide a qualidade da task

### R2 — a análise **não escreve no destino**
Nenhuma linha em `tbl_002`…`tbl_016`, nenhum device no ews008, nenhuma delivery no ews006, nenhuma configuração no ews033, nenhum `UPDATE` no MSSQL. **Só** `tbl_017`/`tbl_018`/`tbl_019`.

### §1.3 — dedup de unidade habitacional
A unidade-destino é identificada pela **tupla ordenada** `[(kind[0].id, valor), (kind[1].id, valor), …]` seguindo `ORDEM`. Todo `MLENDERECO` legado que produzir a mesma tupla colapsa numa única `tbl_010_unit`; os moradores viram N linhas em `tbl_015_unit_condo_resident` apontando para ela.

O legado é **1-based** (`ORDEM`), o novo é **0-based** (`unit_kind.index`) — `index = ORDEM - 1`.

**Efeito colateral esperado e desejado:** `"101"` vs `"101 "` vs `"APTO 101"` geram unidades distintas. Normalização é **pendência de operador** (`UnitValueNormalization`, Warning), nunca heurística automática.

### R9 — nada se perde
Toda chave lida aterrissa em algum lugar. As da §2.5 viram campo tipado; as demais vão **as-is** para `modulocker_info.settings` (escopo A) ou `condo.legacySettings` (escopo B), com `SettingKeyUnmapped` (Warning). São 141 (`MLPARAMETROOPERACIONAL`) + 10 (`MLMCMPARAMETER`) = **151 chaves**.

### §2.6 — draft × backend
`MLPARAMETROOPERACIONAL` é a intenção do backend legado; `tbl_010_draft_settings` (ews005) é **o que o device tem de fato**. O valor do **draft** é o proposto no `targetData`; a divergência vira `SettingDraftDivergence` (Warning) mostrando os dois lados. Sem draft para o serial ⇒ importa só o backend, com `SettingDraftMissing` (Warning).

### SettingAnalyzer — formato do `legacyRef`
Um item por `(escopo, chave)`:
- escopo device → `legacyRef = "<SNMCM>:<CHAVE>"`
- escopo local  → `"local:<CHAVE>"`
- escopo condo  → `"condo:<CHAVE>"`

### D6 — todo local é condomínio
`MlGroupType.Condo` / `LocalBusinessModel.Condo` **sempre**, qualquer que seja o `IDMODELONEGOCIO`. Modelo ≠ 1 ⇒ `BusinessModelCoercedToCondo` (**Warning**, não Blocker). Divergência entre módulos ⇒ `BusinessModelDivergentAcrossModules` (**Warning**). A pipeline segue para `WaitingOperator` com **zero Blockers** nesses casos (R10).

---

## Testes de integração — Testcontainers (protocolo §5.1)

Harness existente do ews034 (`test/integration-test-setup.ts`, Postgres 15 + Redis 7). Dado **sintético** — o ews027 e o ews005 entram por stub do cliente de bus, não por container MSSQL.

Asserções (§7.1/T12 — T3):

- [ ] **um cenário por `IssueKind` da §5.4** — cada regra dispara exatamente a sua issue, com a severidade correta
- [ ] modelo de negócio ≠ 1 ⇒ `BusinessModelCoercedToCondo` **Warning**, e a pipeline chega a `WaitingOperator` com **zero Blockers** (D6/R10)
- [ ] divergência de modelo entre módulos ⇒ `BusinessModelDivergentAcrossModules` **Warning**, não Blocker
- [ ] chave fora do de-para ⇒ `SettingKeyUnmapped` **e** o valor aparece as-is no `targetData` do item (R9)
- [ ] divergência draft × backend ⇒ `SettingDraftDivergence` com **os dois lados** no `resolution`, e `targetData` = valor do draft (§2.6)
- [ ] serial sem draft ⇒ `SettingDraftMissing`, e o item importa só o lado backend
- [ ] conflito de chave `condo` entre MCMs ⇒ `SettingConflictAcrossModulockers` + valor default do D7 (**depende da resposta do D7**)
- [ ] **as 151 chaves do snapshot sintético produzem 151 itens** — nenhuma sumiu (R9)
- [ ] dois `MLENDERECO` com a mesma tupla de complementos colapsam em **1** item de unidade, com 2 moradores apontando (§1.3)
- [ ] `"101"` e `"101 "` produzem **2** itens de unidade + `UnitValueNormalization` (Warning) — não colapsa sozinho
- [ ] **R2**: ao final da análise, `COUNT(*)` em `tbl_002`…`tbl_016` é idêntico ao de antes; nenhum syncable de destino foi criado na `tbl_900`
- [ ] **R1**: reanalisar a mesma pipeline **não** chama o bus do ews027 de novo — parte do `snapshot` gravado
- [ ] `counters` batem com o número real de itens por seção (§5.5)

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] D7 respondido e o default implementado conforme a resposta
- [ ] 8 analyzers + `AbstractSectionAnalyzer` + uma rule por linha da §5.4
- [ ] `SETTING_ROUTING` cobre as 151 chaves da §2.5; chave ausente cai em `SettingKeyUnmapped`
- [ ] `LegacyImportAnalyzeService` registrado como `@SyncableProvider('LegacyImportAnalyze')`
- [ ] nenhum arquivo existente alterado (ou só Exceção A declarada)
- [ ] todas as asserções acima verdes
- [ ] revisão `fable` limpa · PR para `devel`
