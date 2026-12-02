# T17 — ews034: coluna `legacyId` no destinatário

| | |
|---|---|
| **Serviço** | `ews034.condo.modulocker.com.br` |
| **Modelo** | `sonnet` — 1 coluna + 1 índice, com molde de migration na mesma tabela |
| **Revisor** | `fable` |
| **Onda** | W0 — independente, roda junto com o T0 |
| **Depende de** | — |
| **Bloqueia** | T6 |
| **Proposta** | §1.4, §5.7 (inteira), §5.7.0 (regra do índice), §5.7.3 (UUID não único), §5.7.4 (quem grava), §7.1/T17 |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Worktree

```bash
SVC=/home/devel/core/ews034.condo.modulocker.com.br
WT=/home/devel/core/wt-ews034-resident-legacyid
BR=feat/resident-legacy-id-ews034

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Por que a coluna existe

`MLUSUARIO.UUIDUSUARIO` **não é único no legado**: 618 usuários de QA têm apenas **616 UUIDs distintos** (§5.7.3). Usá-lo como chave de idempotência do morador faria o `upsertBusIdentifier` **fundir dois moradores em silêncio**.

`MLUSUARIO.IDUSUARIO` é `int NOT NULL` e **618/618 distintos** em QA — é a única chave por usuário confiável no legado. Ela vira `tbl_014_resident_alias.legacyId`, a chave de idempotência do morador na R3.

A task é **só schema + entidade**. Roda isolada, sem dependência, e é pré-requisito do T6.

---

## Arquivos novos

```
migration/migrations/<AAAAMMDD do dia>/<timestamp>-add-legacy-id-to-resident-identifier.ts
```

## Arquivos alterados — **Exceção B** (protocolo §2)

- `src/application/models/resident-identifier/resident-identifier.entity.ts` — **+1 `@Column`**
- `src/application/models/resident-identifier/resident-identifier.interface.ts` — **+1 campo**, se o arquivo existir

São **entidades**. Acrescentar coluna é o único modo de mapear um `ADD COLUMN` no TypeORM — autorizado, append-only.

**`ResidentService` não é alterado.** Quem grava o valor é o `ResidentApplier` do T6, por repositório, depois do `createFromBus` (§5.7.4) — `createFromBus` não conhece o campo e não vai conhecer.

---

## A coluna (§5.7.0)

- tipo **`integer`**, **nullable**
- índice **`UNIQUE` simples** — no Postgres, `UNIQUE` permite **N nulos**, e é exatamente o comportamento desejado: destinatário nativo (não importado) tem `legacyId = NULL`, e podem existir milhares; valor preenchido **não repete**
- **sem backfill** — destinatários existentes ficam `NULL`

**Molde da migration:** `migration/migrations/20260721/1785500000000-add-legacy-synched-to-resident-identifier.ts` — **mesma tabela**, mesmo estilo. Copie a estrutura (`ALTER TABLE … ADD COLUMN IF NOT EXISTS`, `down` simétrico, `TableNames.TableResidentAlias`).

Diferença em relação ao molde: aquele faz backfill (`UPDATE … SET legacySynched = true`); **este não faz nenhum**.

## Migration (protocolo §4)

- diretório: `migration/migrations/AAAAMMDD/` — **8 dígitos** no ews034
- **`setOwner(queryRunner, 'ews034', [TableNames.TableResidentAlias])`** no `up` **e** no `down`
- `down` derruba a coluna e o índice

---

## Testes de integração — Testcontainers (protocolo §5.1)

Harness do ews034 (`test/integration-test-setup.ts`).

Asserções (§7.1/T12 — T17):

- [ ] **criar N destinatários nativos com `legacyId = NULL` e nenhum violar o índice** — a metade "N nulos permitidos" da regra da §5.7.0
- [ ] **tentar gravar um `legacyId` já existente ⇒ violação de unicidade** — a outra metade da regra
- [ ] a migration adiciona coluna e índice; `up → down → up` fica limpo
- [ ] destinatários **pré-existentes** ficam com `legacyId = NULL` e continuam funcionando — sem backfill, sem `NOT NULL` retroativo
- [ ] owner de `tbl_014_resident_alias` continua `ews034` após o `up`
- [ ] round-trip: `save` com `legacyId` numérico → `findOne` devolve o mesmo valor
- [ ] `ResidentService` **não aparece no diff**

> As asserções de comportamento de importação que a §7.1/T12 lista sob "T17" — dois `MLUSUARIO` de mesmo `UUIDUSUARIO` entrando com `legacyId` distintos + `ResidentLegacyUuidDuplicated`, e `IDUSUARIO` resolvendo para duas unidades virando `ResidentMultipleUnits` (Blocker) — **não são testáveis aqui**: dependem do analyzer (T3) e do applier (T6), que não existem nesta branch. Elas estão nas DoD do **T3** e do **T6**. Esta task entrega o schema que as torna possíveis.

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] coluna `integer` nullable + índice `UNIQUE` simples, sem backfill
- [ ] migration no molde de `1785500000000-add-legacy-synched-to-resident-identifier.ts`, com `setOwner(qr, 'ews034', …)`
- [ ] `ResidentService` intacto
- [ ] as duas asserções da regra da §5.7.0 (N nulos ok / repetido rejeitado) verdes
- [ ] nenhum applier ou analyzer nesta branch — se apareceu, saiu do escopo
- [ ] revisão `fable` limpa · PR para `devel`
