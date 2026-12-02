# T2 — ews034: schema da pipeline de importação

| | |
|---|---|
| **Serviço** | `ews034.condo.modulocker.com.br` |
| **Modelo** | `sonnet` — forma totalmente definida na proposta; o trabalho é seguir molde existente |
| **Revisor** | `fable` |
| **Onda** | W1 |
| **Depende de** | T0 |
| **Bloqueia** | T3, T4, T14 |
| **Proposta** | §5.1, §5.2, §5.3, §5.4, §5.5 |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Worktree

```bash
SVC=/home/devel/core/ews034.condo.modulocker.com.br
WT=/home/devel/core/wt-ews034-import-schema
BR=feat/import-legado-schema-ews034

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Objetivo

Criar as 3 tabelas da pipeline, suas entidades e seus enums. **Só schema** — nenhum analyzer, nenhum applier, nenhum endpoint. Esses são T3, T6 e T4.

`tbl_017` é o próximo número livre (o último é `tbl_016_wpp_chat_session`).

---

## Arquivos novos

```
migration/migrations/<AAAAMMDD do dia>/<timestamp>-legacy-import-tables.ts
src/application/models/legacy-import/legacy-import-pipeline.entity.ts     # §5.1 — tbl_017
src/application/models/legacy-import/legacy-import-item.entity.ts         # §5.2 — tbl_018
src/application/models/legacy-import/legacy-import-issue.entity.ts        # §5.3 — tbl_019
src/application/models/legacy-import/enums/legacy-import-phase.enum.ts
src/application/models/legacy-import/enums/legacy-import-section.enum.ts
src/application/models/legacy-import/enums/legacy-import-decision.enum.ts
src/application/models/legacy-import/enums/legacy-import-item-status.enum.ts
src/application/models/legacy-import/enums/legacy-import-issue-kind.enum.ts
src/application/models/legacy-import/enums/legacy-import-severity.enum.ts
```

Os enums espelham os do `ec010.types` publicados no T0 (§5.4 traz o catálogo completo de `LegacyImportIssueKind` — **todos os 30+ kinds**, não um subconjunto). Onde o `ec010.types` já define o enum, **importe-o** em vez de redeclarar; o arquivo local existe apenas quando o valor é interno do ews034.

## Arquivos alterados — **Exceção A** (protocolo §2)

- `src/application/const/table-names.ts` — **+3 constantes**: `TableLegacyImportPipeline` (`tbl_017_legacy_import_pipeline`), `TableLegacyImportItem` (`tbl_018_legacy_import_item`), `TableLegacyImportIssue` (`tbl_019_legacy_import_issue`)
- `src/application/providers/database/database.module.ts` — **+3 entidades** no array

Só acréscimo. Nenhuma entidade existente é alterada.

---

## Migration (protocolo §4)

- diretório: `migration/migrations/AAAAMMDD/` — **8 dígitos** no ews034
- molde: `queryRunner.createTable` + `TableIndex`, enums via `migration/enum-helper.ts`
- referência de estilo: `migration/migrations/20260721/1785500000000-add-legacy-synched-to-resident-identifier.ts`
- **`setOwner(queryRunner, 'ews034', [tbl_017, tbl_018, tbl_019])`** no `up` **e** no `down`. Sem isso o app quebra em runtime com `permission denied for table …`
- `down` derruba as 3 tabelas e os tipos enum criados, na ordem inversa

Índices que a pipeline precisa (derivados do uso em T3/T4/T6):
- `tbl_017`: `legacyCondoId`, `phase`
- `tbl_018`: `pipelineId`, `(pipelineId, section)`, `legacyRef`
- `tbl_019`: `pipelineId`, `(pipelineId, severity)`, `itemId`

---

## Entidades

Estendem `SystemBaseEntityFull`, como as demais do serviço. Campos exatamente conforme §5.1, §5.2 e §5.3 — inclusive `snapshot: jsonb` (R1), `counters: jsonb` (§5.5: `modulockers, unitKinds, unitValues, units, residents, deliveries, deviceSettings, localSettings, condoSettings, blockers, warnings`), `resolution: jsonb` e `resolvedBy`/`resolvedAt` (R8).

---

## Testes de integração — Testcontainers (protocolo §5.1)

Convenção do ews034: `test/integration-test-setup.ts` (Postgres 15 + Redis 7) + `test/jest-e2e.json`. **Reuse o harness existente**, não crie outro.

Asserções:

- [ ] as **migrations reais rodam** do zero no container e criam `tbl_017`, `tbl_018`, `tbl_019` com todos os índices
- [ ] `down` reverte as 3 tabelas e os tipos enum, deixando o schema como antes (rodar `up → down → up`)
- [ ] o owner das 3 tabelas é `ews034` após o `up` — consultar `pg_tables.tableowner`
- [ ] as 3 entidades estão registradas: `dataSource.getRepository(LegacyImportPipelineModel)` resolve e um `save`+`findOne` completo faz round-trip, incluindo `snapshot`/`counters`/`resolution` em `jsonb`
- [ ] o `default` de `phase` é `Analyzing` quando o campo é omitido no insert
- [ ] os enums Postgres aceitam **todos** os valores do catálogo da §5.4 — insira um item por `LegacyImportIssueKind` e asserte que nenhum estoura `invalid input value for enum`

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] 1 migration + 3 entidades + enums
- [ ] `table-names.ts` e `database.module.ts` alterados **só** com acréscimo (Exceção A)
- [ ] `setOwner(qr, 'ews034', …)` no `up` e no `down`
- [ ] `up → down → up` limpo no container
- [ ] todas as asserções acima verdes
- [ ] nenhum analyzer/applier/endpoint nesta branch — se apareceu, saiu do escopo
- [ ] revisão `fable` limpa · PR para `devel`
