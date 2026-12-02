# T0 — Contratos: `ec010.types` + `ec016.message.bus`

| | |
|---|---|
| **Serviço** | `ec010.types.modulocker.com.br` · `ec016.message.bus.modulocker.com.br` (submódulos) |
| **Modelo** | `opus` — é o contrato que **todos** os serviços importam; um erro aqui se propaga para 6 repositórios |
| **Revisor** | `fable` |
| **Onda** | W0 |
| **Depende de** | — |
| **Bloqueia** | T1, T2, T5, T7, T13, T15 (toda a W1) |
| **Proposta** | §6 (contratos completos), §6.4 (`LegacyCondoSnapshotInterface`), §2.7a (`LocalSettingsInterface`), §5.1–§5.3 (enums da pipeline) |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Objetivo

Publicar as interfaces e os nomes de pattern que a importação inteira usa. Nenhuma lógica — só tipo, enum e cliente tipado de bus.

---

## Worktree

Dois repositórios, dois PRs. Os componentes vivem como submódulo dentro dos serviços; trabalhe a partir de um serviço que já os tenha (ex.: ews034).

```bash
SVC=/home/devel/core/ews034.condo.modulocker.com.br
WT=/home/devel/core/wt-ec010-import-legado
BR=feat/import-legado-types

cd "$SVC"
git fetch origin --prune
git worktree add -b chore/t0-host "$WT" origin/devel   # host descartável
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive

# ec010.types
cd "$WT/src/components/ec010.types.modulocker.com.br"
git fetch origin && git checkout -B "$BR" origin/devel

# ec016.message.bus
cd "$WT/src/components/ec016.message.bus.modulocker.com.br"
git fetch origin && git checkout -B "$BR" origin/devel
```

O host `chore/t0-host` **não vira PR** — serve só para hospedar os submódulos. Descarte no fim.

---

## Arquivos novos — `ec010.types.modulocker.com.br/`

```
ews027/legacy-import/legacy-condo-snapshot.interface.ts
ews027/legacy-import/legacy-condo-list-item.interface.ts
ews027/legacy-import/legacy-delivery-page.interface.ts
ews027/legacy-import/legacy-app-only.interface.ts
ews027/legacy-import/legacy-business-model.interface.ts
ews027/legacy-import/legacy-settings.interface.ts
ews005/legacy-import/legacy-draft-settings-read.interface.ts
ews008/legacy-import/legacy-device-import.interface.ts
ews033/legacy-import/legacy-local-settings-import.interface.ts
ews033/local-settings/local-settings.interface.ts      # LocalSettingsInterface + LocalBusinessModel — §2.7a
ews006/legacy-import/legacy-delivery-import.interface.ts
ews034/legacy-import/legacy-import-phase.enum.ts
ews034/legacy-import/legacy-import-section.enum.ts
ews034/legacy-import/legacy-import-issue.interface.ts
```

Conteúdo: **transcreva literalmente** as declarações da proposta — §6.4 (`LegacyCondoSnapshotInterface`, com `businessModels`, `logicalUnits`, `settings.operational`, `settings.mcm`, `draftSettings`, `modules[].boxes[].idParametro`), §2.7a (`LocalSettingsInterface` + `LocalBusinessModel`), §6.3 (payloads de `bus-device-import-legacy`, `bus-local-settings-import-legacy`, `bus-delivery-import-legacy`), §5.4 (catálogo de `LegacyImportIssueKind` como enum), §5.1–§5.3 (`LegacyImportPhase`, `LegacyImportSection`, decisão, status de item, severidade).

Não invente campo que a proposta não declara. Campo faltando é pergunta, não improviso.

Siga a organização por serviço já existente no `ec010.types` (`ews006/delivery/delivery-types.ts`, `ews008/ml-group/ml-group-type.enum.ts`) e o `index`/barrel do componente, se houver.

## Arquivos novos e alterados — `ec016.message.bus.modulocker.com.br/`

**Alterado — Exceção A (append-only):**
- `message-bus-services.ts` → **+8 constantes** (§6): `bus-legacy-import-condo-list`, `bus-legacy-import-condo-snapshot`, `bus-legacy-import-deliveries`, `bus-legacy-import-set-app-only`, `bus-draft-settings-read-by-serials`, `bus-device-import-legacy`, `bus-local-settings-import-legacy`, `bus-delivery-import-legacy`.

**Novos** — clientes tipados, no molde dos que já existem (`ews027/transaction/transaction.service.ts`, `ews007/cheaper/cheaper.service.ts`):
```
ews027/legacy-import/bus-legacy-import.service.ts
ews005/legacy-import/bus-draft-settings-read.service.ts
ews008/legacy-import/bus-device-import.service.ts
ews033/legacy-import/bus-local-settings-import.service.ts
ews006/legacy-import/bus-delivery-import.service.ts
```

---

## Validação — Testcontainers **não se aplica**

Não há runtime a exercitar: `ec010.types` é declaração de tipo (apagada na compilação) e `ec016.message.bus` é cliente tipado sem estado. Protocolo §5.4.

O que substitui, e é obrigatório:

1. `npx tsc --noEmit` verde nos **dois** componentes.
2. `yarn build` verde nos **6 serviços consumidores** (ews005, ews006, ews008, ews027, ews033, ews034) com o ponteiro de submódulo apontando para a branch do T0. Isso prova que nenhum tipo novo quebra código existente e que os barrels resolvem.
3. Nenhum símbolo existente foi renomeado, removido ou teve assinatura alterada — o diff é **puramente aditivo**. O revisor fable5 confirma isso item a item.

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] 14 interfaces/enums criados em `ec010.types`, fiéis a §6.4/§2.7a/§6.3/§5.4/§5.1–5.3
- [ ] 8 constantes acrescentadas a `message-bus-services.ts` — **só acréscimo**
- [ ] 5 clientes tipados criados em `ec016.message.bus`
- [ ] `tsc --noEmit` verde nos dois componentes
- [ ] `yarn build` verde nos 6 consumidores com o ponteiro bumpado
- [ ] diff puramente aditivo — nenhum símbolo existente alterado
- [ ] revisão `fable` limpa
- [ ] **2 PRs** abertos para `devel`: um em `ec010.types.modulocker.com.br`, outro em `ec016.message.bus.modulocker.com.br`
- [ ] host `chore/t0-host` descartado — **`git worktree remove --force`**, porque o ponteiro de submódulo fica modificado e o `remove` sem `--force` recusa worktree suja. A branch do host **não** é pushada

> **Os 2 PRs precisam estar mergeados em `devel` antes de qualquer task da W1 abrir PR** — o bump de ponteiro de cada serviço consumidor viaja dentro do PR de feature daquele serviço (protocolo §1.1).
