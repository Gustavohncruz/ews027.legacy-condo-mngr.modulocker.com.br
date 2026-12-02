# T4 — ews034: REST de curadoria

| | |
|---|---|
| **Serviço** | `ews034.condo.modulocker.com.br` |
| **Modelo** | `sonnet` — a tabela de rotas está fechada na §7.1/T4; é seguir o molde de controller do serviço |
| **Revisor** | `fable` |
| **Onda** | W2 |
| **Depende de** | T2 |
| **Bloqueia** | T6, T9, T11 |
| **Proposta** | §5.8 (pendência preenchível), §5.8.1 (quem fecha o quê), §5.8.5 (`ItemValidator`), §7.1/T4 |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Worktree

```bash
SVC=/home/devel/core/ews034.condo.modulocker.com.br
WT=/home/devel/core/wt-ews034-import-api
BR=feat/import-legado-api-ews034

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Arquivos novos

```
src/application/controllers/legacy-import/legacy-import.controller.ts
src/application/controllers/legacy-import/dtos/*.dto.ts
src/application/services/legacy-import/legacy-import.service.ts        # Facade (§4)
src/application/services/legacy-import/legacy-import.module.ts
src/application/services/legacy-import/validators/{condo,setting,unit,resident}.item-validator.ts   # §5.8.5
```

## Arquivos alterados — **Exceção A** (protocolo §2)

- `src/application/settings/endpoint-names.ts` — **+1 constante** `LegacyImport = 'legacy-import'`
- módulo raiz de controllers (`src/main.module.ts` ou equivalente) — **+1 import** do módulo novo

`CondoService`, `condo.controller.ts` e demais services existentes **não são alterados**.

---

## Rotas

`@UseGuards(JwtAuthGuard)`, `@UserHasProfile({ profiles: [backoffice] })`.

| Método | Rota | Ação |
|---|---|---|
| `GET` | `/legacy-import/condos` | lista condomínios do Delphi (via bus do T1) + flag `imported` (join local por `id`) |
| `GET` | `/legacy-import/condos/size` | contagem |
| `POST` | `/legacy-import/pipelines` | `{ legacyCondoId }` → cria pipeline `Analyzing` + `syncableHelper.creator(id, 'LegacyImportAnalyze')` |
| `GET` | `/legacy-import/pipelines` | lista por `phase` |
| `GET` | `/legacy-import/pipelines/:id` | cabeçalho + `counters` |
| `GET` | `/legacy-import/pipelines/:id/sections/:section` | itens paginados (Condomínio / Modelo de negócio / Configurações / Complementos / Usuários) |
| `PATCH` | `/legacy-import/items/:id` | `{ targetData }` — edição do de-para; **revalida e fecha por si as issues preenchíveis que passaram a estar válidas** (§5.8.1) |
| `POST` | `/legacy-import/items/:id/decision` | `{ decision: Approved\|Skipped }` |
| `POST` | `/legacy-import/issues/:id/resolve` | `{ resolution }` — **apenas** Warnings e Blockers **de decisão**; issue preenchível **não** fecha por aqui |
| `POST` | `/legacy-import/pipelines/:id/confirm` | valida "zero blockers em aberto" → `phase=Applying` + `creator(id,'LegacyImportApply')` |
| `POST` | `/legacy-import/pipelines/:id/retry` | de `Error` → reprocessa a partir do snapshot |
| `GET` | `/legacy-import/pipelines/:id/journey` | `SyncableItemJourneyModel` filtrado — mesmo padrão de `getActivationJourney` (`condominios.service.ts:608`) |

---

## `ItemValidator` — o núcleo da task (§5.8.5)

Um validador **por seção**, implementado **uma vez** e chamado em **dois** momentos: no `PATCH` de `targetData` e de novo no `confirm`. Ele fecha e reabre as issues preenchíveis.

Reusa `sanitizeDocument` e `isValidCNPJ`, que **já existem** no serviço (§5.8.3) — não reimplemente validação de CNPJ.

### A regra que não pode ser afrouxada (§5.8.1)

> Blocker **preenchível** fecha **só** por revalidação do `targetData`. **Nunca** por `POST /issues/:id/resolve`.

Motivo: se o operador marcasse um Blocker preenchível como "resolvido" sem preencher, o apply estouraria `NOT NULL` no meio da pipeline, com parte do condomínio já materializada. O `POST /issues/:id/resolve` **rejeita** issue preenchível, e o `confirm` revalida tudo de novo antes de liberar.

Blockers preenchíveis (§5.4): `CondoCnpjMissing`, `CondoCnpjInvalid`, `CondoOwnerMissing`, `CondoCnpjConflict`, `AddressIncomplete`.

### Serialização (regra do mesh)

Jamais externalizar `idx` e `updatedAt`. Enums sempre expostos pela **key** (string), nunca pelo valor numérico.

---

## Testes de integração — Testcontainers (protocolo §5.1)

Harness do ews034 (`test/integration-test-setup.ts` + `test/jest-e2e.json`), com `supertest`. Guards de auth mockados, como nos `test/controllers/*.e2e-spec.ts` existentes.

Asserções (§7.1/T12 — T4):

- [ ] `PATCH` de `targetData` com **CNPJ válido** ⇒ `CondoCnpjMissing` fecha sozinha, com `resolvedBy` e `resolvedAt` preenchidos
- [ ] `PATCH` com **CNPJ inválido** ⇒ vira `CondoCnpjInvalid` e o `confirm` **continua barrado**
- [ ] `POST /issues/:id/resolve` numa issue **preenchível** ⇒ **rejeitado** (§5.8.1)
- [ ] `POST /issues/:id/resolve` num **Warning** ⇒ aceito, com `resolution` gravado
- [ ] `MLINSTALL` sem owner (o caso real de QA, `IDINSTALL 251`) ⇒ `CondoOwnerMissing` + `AddressIncomplete`, e o `confirm` só passa depois de **os dois** serem preenchidos
- [ ] `confirm` com ≥1 Blocker aberto ⇒ **rejeitado**, `phase` permanece `WaitingOperator`, nenhum syncable `LegacyImportApply` criado na `tbl_900`
- [ ] `confirm` com zero Blockers ⇒ `phase=Applying` + syncable `LegacyImportApply` criado
- [ ] `GET /pipelines/:id/sections/:section` pagina corretamente e não vaza `idx`/`updatedAt`
- [ ] enums saem como **string** no payload, não como número
- [ ] rotas sem JWT ⇒ 401; com perfil sem permissão ⇒ 403

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] 12 rotas respondendo conforme a tabela
- [ ] `ItemValidator` por seção, chamado no `PATCH` **e** no `confirm`
- [ ] issue preenchível **não** fecha por `resolve` — testado
- [ ] `sanitizeDocument`/`isValidCNPJ` reusados, não reimplementados
- [ ] `CondoService` e `condo.controller.ts` intactos
- [ ] só `endpoint-names.ts` e o módulo raiz alterados, por acréscimo (Exceção A)
- [ ] todas as asserções acima verdes
- [ ] revisão `fable` limpa · PR para `devel`
