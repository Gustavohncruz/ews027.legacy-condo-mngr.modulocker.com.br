# T13 — ews033: ativar `local-settings` e importar as configurações do Modulocker

| | |
|---|---|
| **Serviço** | `ews033.condo-middleware.modulocker.com.br` |
| **Modelo** | `opus` — a tabela `tbl_001_local_settings` é um andaime dormente; ativá-la é mais do que "gravar um jsonb", e o merge de chaves não pode apagar configuração viva de armário em produção |
| **Revisor** | `fable` |
| **Onda** | W1 |
| **Depende de** | T0 |
| **Bloqueia** | T6 |
| **Proposta** | §2.2, §2.4, §2.5, §2.7a, §2.7b, §7.1/T13, R9, R10 |

Leia antes: `PROTOCOLO-EXECUCAO.md` **e** o `CLAUDE.md` do ews033 — ele diz explicitamente *"não editar services existentes sem consultar e pedir autorização"*, o que reforça a regra desta execução.

---

## Worktree

```bash
SVC=/home/devel/core/ews033.condo-middleware.modulocker.com.br
WT=/home/devel/core/wt-ews033-local-settings
BR=feat/import-legado-local-settings-ews033

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## O andaime dormente — por que a task é maior do que parece

`tbl_001_local_settings` **não funciona hoje** (§2.2, §8):
- `LocalSettingsInterface` está **vazia**
- a entidade **não está** em `DatabaseModule.entities`
- **não há migration** que crie a tabela

Ativá-la é escopo explícito desta task, **antes** do importador: migration + registro + interface tipada.

`tbl_002_modulocker_info` já está vivo (entidade registrada em `database.provider.ts:53`, criada por migration) e **não muda de schema** — recebe `IMlSettingUpla[]` (`{key,value}`), que é **exatamente** o formato do legado (§2.7b).

---

## Arquivos novos

```
migration/migrations/<AAMMDD do dia>/<timestamp>-local-settings.ts               # cria tbl_001_local_settings
src/application/services/legacy-import/legacy-local-settings-import.service.ts
src/application/services/legacy-import/legacy-local-settings-import.module.ts
src/application/mb-controllers/legacy-import/bus-local-settings-import.controller.ts
```

## Arquivos alterados

- `src/application/models/local-settings/local-settings.interface.ts` — hoje **vazia**; recebe `LocalSettingsInterface` + `LocalBusinessModel` (§2.7a). Preencher arquivo vazio não é alterar lógica existente
- `src/application/providers/database/database.provider.ts` — **+1 entidade** `LocalSettingsModel` (**Exceção A**)
- módulo de mb-controllers — **+1 import** (**Exceção A**)

`ModulockerInfoEntity` e todos os services do ews033 **permanecem intactos** — o import escreve pelo **repositório**, em serviço novo.

---

## Migration (protocolo §4)

- diretório: `migration/migrations/AAMMDD/` — **6 dígitos** no ews033 (ex.: `260713`), **não** 8 como a proposta sugere
- `setOwner(queryRunner, [tabelas])` — **assinatura de 2 argumentos** no ews033; a role vem de `DATABASE_USER`. Confira `migration/migration.util.ts` antes de escrever
- `up` cria `tbl_001_local_settings` com `settings jsonb`; `down` derruba

---

## Interface (§2.7a)

```ts
export enum LocalBusinessModel {
    Condo       = 0,   // MLMODELONEGOCIO 1 — MlGroupType.Condo
    SelfStorage = 1,   // MLMODELONEGOCIO 2/5 — não usado pela importação (D6)
    ThirdParty  = 2,   // MLMODELONEGOCIO 3   — não usado pela importação (D6)
}

export interface LocalSettingsInterface {
    businessModel:          LocalBusinessModel;
    legacyBusinessModelId?: number;   // MLMODELONEGOCIO.IDMODELONEGOCIO
    legacyOperationId?:     number;   // MLOPERACAO.IDMLOPERACAO
    exclusiveBox:           boolean;  // MLMODELONEGOCIO.BOXEXCLUSIVO
    contactPhone?:          string;   // CONTACTPHONE
    delivererKind?:         number;   // ENTREGADOR
    regularDeliveryMode?:   number;   // REGULARDELIVERYMODE
    logicalUnits: {                   // MLUNIDADELOGICA (1:1 com MLMODULE)
        uuid:          string;        // UUIDUNIDADELOGICA
        description:   string;        // DSUNIDADE
        serialNumber:  string;        // MCM do módulo
        moduleCode:    string;        // DeviceModuleModel.code
        businessModel: LocalBusinessModel;
        status:        number;        // STUNIDADELOGICA
        activatedAt?:  string;        // DHATIVACAO
    }[];
    importedFrom?: { legacyCondoId: string; pipelineId: string; at: string };
}
```

**D6 / R10 — a regra que não admite exceção:** a importação grava **sempre** `businessModel = Condo`, qualquer que seja o modelo de origem. Os outros valores do enum existem para o ews033 representar locais não-condomínio criados por **outros** fluxos.
O dado legado **não se perde** (R9): `legacyBusinessModelId` e `legacyOperationId` guardam a origem.

---

## Implementação

```ts
async importLegacy(dto: LegacyLocalSettingsImportInterface): Promise<boolean> {
    // 1) upsert de tbl_001_local_settings (linha única do local) com o jsonb da §2.7a
    // 2) para cada modulocker: findOne(modulocker_info by serialNumber)
    //    -> MERGE de settings[] por chave — o import NÃO apaga chave existente
    //       que não veio do legado
    //    -> grava draftSettingCode quando o snapshot trouxe
    // 3) idempotente: reaplicar sobrescreve SÓ as chaves presentes no payload (R3)
    // 4) NÃO dispara ação Atrio contra o device — a propagação para o armário
    //    continua sendo o fluxo normal do middleware, fora da importação (R2/R4)
}
```

Pattern: `bus-local-settings-import-legacy` (§6.3).

**O passo 4 é o mais fácil de errar.** Escrever no `modulocker_info` é só materializar dado. Descer isso para o armário físico (ação Atrio `WriteDraftSettings`) está **fora de escopo** (§9) — e fazer isso durante a importação reescreveria armários em produção com valor antigo.

---

## Testes de integração — Testcontainers (protocolo §5.1)

ews033 já tem `@testcontainers/postgresql`. Reuse a convenção do repositório.

Asserções (§7.1/T12 — T13):

- [ ] `local_settings` criado com **`businessModel = Condo` mesmo quando o `IDMODELONEGOCIO` de origem é 2, 3 ou 5** (D6)
- [ ] `legacyBusinessModelId` e `legacyOperationId` guardam a origem em todos esses casos (R9)
- [ ] `logicalUnits` traz **um item por módulo**, com `moduleCode` preenchido
- [ ] `modulocker_info.settings` recebe **a união das chaves de escopo device**
- [ ] **merge não destrutivo** — semeie um `modulocker_info` com a chave `X` (que não vem do legado), importe, e asserte que `X` **continua lá** com o valor original
- [ ] **idempotência (R3)** — reaplicar sobrescreve só as chaves do payload; chaves alheias intactas; zero duplicata em `local_settings`
- [ ] `draftSettingCode` gravado quando o payload trouxe; preservado quando não trouxe
- [ ] **nenhuma ação Atrio disparada** contra o device durante o import (R2/R4) — espione o cliente Atrio/MQTT e falhe se for chamado
- [ ] a migration cria a tabela e `up → down → up` fica limpo
- [ ] `ModulockerInfoEntity` e os services do ews033 **não aparecem no diff**

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] `tbl_001_local_settings` saiu do estado dormente: migration + entidade registrada + interface tipada
- [ ] migration em `AAMMDD/` com `setOwner(qr, [tabelas])` — assinatura de 2 argumentos, confirmada em `migration.util.ts`
- [ ] `businessModel = Condo` fixo, com a origem preservada
- [ ] merge por chave, não substituição
- [ ] nenhuma ação Atrio contra device
- [ ] `CLAUDE.md` do ews033 respeitado — services existentes intactos
- [ ] todas as asserções acima verdes
- [ ] revisão `fable` limpa · PR para `devel`
