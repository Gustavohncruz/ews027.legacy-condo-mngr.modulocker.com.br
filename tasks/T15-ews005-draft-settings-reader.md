# T15 — ews005: leitor de `draft_settings` por serial

| | |
|---|---|
| **Serviço** | `ews005.devices.modulocker.com.br` |
| **Modelo** | `sonnet` — é uma consulta com join; o cuidado está em **não** reusar o caminho que fala com o device |
| **Revisor** | `fable` |
| **Onda** | W1 |
| **Depende de** | T0 |
| **Bloqueia** | T3 |
| **Proposta** | §2.3, §2.6, §6.2, §7.1/T15 |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## ⚠️ Desenho corrigido em relação à proposta

A §7.1/T15 diz:

> `src/common/services/draft-settings/draft-settings.service.ts` (+ método `findBySerials` — **ÚNICA alteração**)
> `src/common/mb-controllers/draft-settings/draft-settings.controller.ts` (+ 1 `@MessagePattern`)

Isso **altera um service existente e um controller existente**, o que a regra desta execução proíbe. E não é necessário: a consulta é leitura pura de banco e não depende de nada que já esteja naqueles arquivos.

**Desenho adotado** — o mesmo do T13, que a proposta já desenha assim: **serviço novo + mb-controller novo em `legacy-import/`**, com repositório próprio injetado. Mesmo SQL, zero edição de arquivo existente, coerente com todas as outras tasks do plano.

---

## Worktree

```bash
SVC=/home/devel/core/ews005.devices.modulocker.com.br
WT=/home/devel/core/wt-ews005-draft-reader
BR=feat/import-legado-draft-reader-ews005

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Arquivos novos

```
src/common/services/legacy-import/draft-settings-read.service.ts
src/common/services/legacy-import/draft-settings-read.module.ts
src/common/mb-controllers/legacy-import/bus-draft-settings-read.controller.ts
```

## Arquivo alterado — **Exceção A** (protocolo §2)

- módulo de mb-controllers do ews005 — **+1 import** do módulo novo

`draft-settings.service.ts` e `draft-settings.controller.ts` **permanecem intactos**.

---

## Implementação

```ts
async findBySerials(serials: string[]): Promise<{ serialNumber: string; code: string; setting: Record<string, any> }[]> {
    // SELECT ... FROM tbl_010_draft_settings ds
    //   JOIN tbl_*_ml_legacy ml ON ml.id = ds."mlLegacyId"
    //  WHERE ml."mlSerialNumber" IN (:...serials)
}
```

Pattern: `bus-draft-settings-read-by-serials` — `{ serialNumbers: string[] }` → `{ serialNumber, code, setting }[]` (§6.2).

### Por que um pattern novo, e não os existentes

Os patterns `update-ml-draftsettings` e `readFromLegacy` (`draft-settings.controller.ts:15,57`) **disparam ação Atrio contra o Modulocker físico**. Com o armário offline eles falham — e uma análise em lote precisa funcionar com armário offline (§2.6, §6.2).

O leitor novo é **leitura pura de banco**. **Não** usa `MlActionsLegacyOnMup`. Não fala com device nenhum.

### Por que isso importa a jusante

Este é o lado "verdade do device" do §2.6: `MLPARAMETROOPERACIONAL` é a **intenção do backend** legado; `tbl_010_draft_settings` é **o que o device tem de fato**. O T3 compara os dois, adota o draft como proposto e emite `SettingDraftDivergence` (Warning) quando divergem, `SettingDraftMissing` quando o serial não tem draft.

⇒ **serial sem draft não é erro.** O retorno omite o serial (ou devolve entrada vazia, conforme a interface do T0) — nunca estoura exceção. O T3 é quem trata isso como pendência.

---

## Testes de integração — **bootstrap do harness é escopo desta task**

O ews005 **não tem Testcontainers**. Protocolo §5.2.

**Setup:**
- `devDependencies`: `testcontainers`, `@testcontainers/postgresql`
- molde: o do ews034 (`test/integration-test-setup.ts`) — container `postgres:15`, exporta `POSTGRES_*` para `process.env`, `CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`, **roda as migrations reais** do ews005 para montar o schema, limpa entre testes
- `jest-e2e.json` com `testTimeout: 30000` e `moduleNameMapper` de `^src/(.*)$`

Asserções:

- [ ] N seriais na entrada ⇒ N entradas na saída, cada uma com `serialNumber`, `code` e `setting` corretos
- [ ] **serial sem draft não estoura** — é omitido/vazio, sem exceção
- [ ] serial inexistente em `ml_legacy` idem
- [ ] lista vazia ⇒ retorno vazio, sem erro
- [ ] o `setting` (jsonb) faz round-trip íntegro, com chaves aninhadas
- [ ] **nenhuma ação Atrio disparada** — espione `MlActionsLegacyOnMup` (ou o cliente MQTT) e falhe se for chamado. **É a asserção central da task**
- [ ] a consulta é **uma só** para N seriais — sem N+1
- [ ] `draft-settings.service.ts` e `draft-settings.controller.ts` **não aparecem no diff**
- [ ] os patterns existentes continuam respondendo como antes

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] serviço e mb-controller **novos** em `legacy-import/` — desenho corrigido em relação à §7.1/T15
- [ ] `draft-settings.service.ts` e `draft-settings.controller.ts` intactos, confirmado no diff
- [ ] leitura pura de banco; zero ação Atrio; funciona com armário offline
- [ ] serial sem draft tratado sem exceção
- [ ] harness Testcontainers bootstrapado no ews005 (é a primeira vez no serviço)
- [ ] todas as asserções acima verdes
- [ ] revisão `fable` limpa · PR para `devel`
