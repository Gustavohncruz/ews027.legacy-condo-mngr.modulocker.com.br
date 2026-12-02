# T1 — ews027: leitor do legado (snapshot, listagem, configurações, encomendas)

| | |
|---|---|
| **Serviço** | `ews027.legacy-condo-mngr.modulocker.com.br` |
| **Modelo** | `opus` — modelagem de 8 consultas sobre schema Delphi mal documentado, com risco de perda silenciosa de dado (§1.4) |
| **Revisor** | `fable` |
| **Onda** | W1 |
| **Depende de** | T0 (mergeado em `devel` dos componentes) |
| **Bloqueia** | T3, T8 |
| **Proposta** | §1.1–§1.6, §2.1, §2.3, §6.1, §6.4, §7.1/T1 |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Worktree

```bash
SVC=/home/devel/core/ews027.legacy-condo-mngr.modulocker.com.br
WT=/home/devel/core/wt-ews027-import-reader
BR=feat/import-legado-reader-ews027

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Objetivo

Expor o legado para leitura, por message bus, **sem tocar em nada que já existe** e **sem os filtros do sync normal**.

O ponto central da task, e o motivo de ser `opus`: a query de `findByUuidUsuario` (`user.service.ts:485-490`) **exclui** usuários com qualquer `MLCOMPLEMENTO` vazio, e `user.service.ts:544` filtra condomínios sem unidades. Na sincronização normal isso é correto — cadastro incompleto não sincroniza. **Na importação isso é perda de dado silenciosa.** Por isso o leitor é serviço novo, com consultas próprias (§1.4).

---

## Arquivos novos

```
src/common/services/legacy-import/legacy-import-reader.service.ts
src/common/services/legacy-import/legacy-import-reader.module.ts
src/common/services/legacy-import/assemblers/legacy-condo-snapshot.assembler.ts
src/common/services/legacy-import/assemblers/legacy-settings.assembler.ts
src/common/services/legacy-import/assemblers/legacy-delivery-page.assembler.ts
src/common/mb-controllers/legacy-import/legacy-import.controller.ts
src/common/mb-controllers/legacy-import/legacy-import.module.ts
```

### Entidades Delphi que **faltam** — escopo adicional desta task

Verificado em 2026‑07‑30: existem 36 entidades em `src/common/models/delphi/`, e **nenhuma** destas cinco tabelas tem entidade em lugar nenhum de `src`. A §6.4 exige `businessModels`, `logicalUnits` e a trilha de encomenda — sem elas o snapshot não fecha. A lista de arquivos da §7.1/T1 omite isso; **é escopo real do T1**:

```
src/common/models/delphi/MlLogTransacao/MlLogTransacao.entity.ts      # MLLOGTRANSACAO — trilha (§5.6)
src/common/models/delphi/MlStTransacao/MlStTransacao.entity.ts        # MLSTTRANSACAO — catálogo de 17 status
src/common/models/delphi/MlModeloNegocio/MlModeloNegocio.entity.ts    # MLMODELONEGOCIO (§2.1)
src/common/models/delphi/MlOperacao/MlOperacao.entity.ts              # MLOPERACAO (§2.1)
src/common/models/delphi/MlModeloNegocio/MlStModeloNegocio.entity.ts  # MLSTMODELONEGOCIO (§2.1)
```

Molde: qualquer entidade existente da pasta (ex.: `MlUnidadelogica.entity.ts`). Colunas conforme §2.1 e §5.6. **São entidades de leitura de schema alheio** — nenhuma migration as cria; o schema é do Delphi.

## Arquivo alterado — **Exceção A** (protocolo §2)

- `src/common/mb-controllers/mb-controller.module.ts` — **+1 import** do `LegacyImportModule` no array de `imports`. Nada mais.

Nenhum outro arquivo existente é tocado (R4 / §1.4).

---

## Implementação

```ts
class LegacyImportReaderService {
    listCondos(filter: LegacyImportListFilter): Promise<QueryFormaterInterface>;
    buildSnapshot(uuidInstall: string): Promise<LegacyCondoSnapshotInterface>;
    readDeliveries(req: LegacyDeliveryPageRequest): Promise<LegacyDeliveryPageInterface>;
}
```

`buildSnapshot` — consultas parametrizadas com `WITH(NOLOCK)` (padrão do serviço, ver `user.service.ts:476`), **sem** o filtro de cadastro incompleto:

1. `MLINSTALL` **LEFT JOIN** `MLOWNER` **LEFT JOIN** `MLENDERECO` **LEFT JOIN** `MLCIDADE` **LEFT JOIN** `MLUF`, por `UUIDINSTALL`.
   **Obrigatoriamente LEFT.** `MLINSTALL.IDOWNER` pode ser nulo (1 dos 11 installs de QA). Com INNER o condomínio **sumiria do snapshot** e a pendência do D4 nunca dispararia (§5.8.2).
2. `MLOWNER_MLTIPOCOMPLEMENTO` ⨝ `MLTIPOCOMPLEMENTO`, ordenado por `ORDEM`
3. `MLMCM` ⨝ `MLMODULE` ⨝ `MLUNIDADELOGICA` ⨝ `MLBOX` ⨝ `MLTAMANHOBOX` ⨝ `MLTEMPLATEBOX`
4. `MLMCM_COMPLEMENTOPADRAO` por `MLMCM.IDENDERECO`
5. `MLGRUPOUSUARIO_MLUSUARIO` ⨝ `MLGRUPOUSUARIO` ⨝ `MLUNIDADELOGICA` ⨝ `MLMODULE` ⨝ `MLMCM` ⨝ `MLUSUARIO` ⨝ `MLUSUARIO_MLENDERECO` ⨝ `MLCOMPLEMENTO`
6. `MLUNIDADELOGICA` ⨝ `MLMODELONEGOCIO` ⨝ `MLOPERACAO` por `MLMODULE.IDMCM ∈ MCMs do install`; mais o catálogo completo de `MLMODELONEGOCIO`/`MLOPERACAO` (§2.1)
7. `MLPARAMETROOPERACIONAL` (141 chaves) e `MLMCMPARAMETER` (10 chaves) por `IDMCM ∈ MCMs do install`, mais as colunas de configuração de `MLMCM` (§2.3)
8. agregados de `MLTRANSACAO` para `stats`

`listCondos` — por condomínio: `mcmCount`, `userCount`, `activeMcmCount` (`STMCM=1`), `businessModel` (o `DSMODELONEGOCIO` distinto das unidades lógicas; `"múltiplos"` quando diverge) e `lastTransactionAt`. É o insumo dos filtros **Ativos/Inativos** da tela do T9.

`readDeliveries` — paginado, e **cada item carrega a trilha `MLLOGTRANSACAO`**: `{ idLogTransacao, idStTransacao, nome, dhLogTransacao, obs }[]`, ordenada por `IDLOGTRANSACAO` (§5.6, §6.1).

**`draftSettings` não vem daqui.** Quem compõe o snapshot unificado é o ews034 (T3), chamando o ews027 (passos 1–8) e o ews005 (T15) e gravando o resultado. O campo existe na interface; o ews027 o devolve vazio.

### Padrão arquitetural

**Anti-Corruption Layer** (§4): `MlUsuario`/`MlMcm` **nunca** cruzam a fronteira. Só o DTO `LegacyCondoSnapshotInterface` do `ec010.types`. Os assemblers são o ponto de tradução.

### Patterns do bus (§6.1)

`bus-legacy-import-condo-list` · `bus-legacy-import-condo-snapshot` · `bus-legacy-import-deliveries`.
O quarto pattern (`bus-legacy-import-set-app-only`) é do **T8** e entra neste mesmo controller — deixe o arquivo preparado para receber o handler, mas **não o implemente aqui**.

### R2 — leitura pura

Nenhum `INSERT`/`UPDATE`/`DELETE` no MSSQL. Zero. A única escrita da importação no Delphi é o T8.

---

## Testes de integração — **bootstrap do harness é escopo desta task**

O ews027 **não tem Testcontainers** e o banco legado é **MSSQL**. Protocolo §5.3.

**Setup:**
- `devDependencies`: `testcontainers`, `@testcontainers/mssqlserver`
- imagem `mcr.microsoft.com/mssql/server:2022-latest`, com **`ACCEPT_EULA=Y`** (obrigatório) — layer de ~1.5 GB no primeiro run, custo conhecido e aceito
- **o schema legado não existe em migration**: `migration/sqlserver/migrations/260406/1775498410333-big-bang.ts` cria só `tbl_900_syncable_entities` e `tbl_901_syncable_attempt_errors`
  ⇒ o harness monta o schema com um `DataSource` de teste com **`synchronize: true`** sobre `src/common/models/delphi/**/*.entity.ts` (as 36 existentes + as 5 novas), e semeia dado sintético.
  **`synchronize` é exclusivo do harness.** Jamais no runtime — `migration/sqlserver/typeorm.config.ts` mantém `synchronize: false`.
- convenção de arquivo: espelhe a do ews006 (`src/test/integration/*.integration.spec.ts` + `src/test/fixtures/`), que é a mais próxima de um serviço sem `test/` estruturado

**Asserções obrigatórias (§7.1/T12 — T1):**

- [ ] `MLINSTALL` **sem owner** aparece no snapshot com `condo.cnpj`/`razaoSocial`/`endereco` nulos — prova o LEFT JOIN e habilita o `CondoOwnerMissing` do T3
- [ ] usuário com `MLCOMPLEMENTO` vazio **aparece** no snapshot — prova que o filtro de `user.service.ts:485-490` não foi herdado (§1.4)
- [ ] condomínio sem unidades **aparece** no `listCondos` — prova que o filtro de `user.service.ts:544` não foi herdado
- [ ] `businessModels` e `logicalUnits` vêm completos, com 1 unidade lógica por módulo (§2.1)
- [ ] `settings.operational` + `settings.mcm` trazem **todas** as chaves semeadas (as 141 + 10 do cenário) — nenhuma perdida (R9)
- [ ] `modules[].boxes[].idParametro` presente em todo box (insumo do T5 / §1.6.6)
- [ ] `readDeliveries` devolve a trilha `MLLOGTRANSACAO` ordenada por `IDLOGTRANSACAO`, inclusive numa trilha **não-monotônica** (replicar o `8 → 0 → 5` da transação 218881 de QA)
- [ ] **nenhuma escrita no MSSQL** durante todo o teste (R2) — asserte contando linhas antes/depois nas tabelas tocadas

**Validação complementar contra QA — manual, não automatizada.** Rodar `buildSnapshot` contra `ml-co-qa…/modulocker_condominios` num condomínio real com ≥2 MCMs e ≥50 usuários, e conferir que `businessModels`, `logicalUnits` e as 151 chaves vieram completos. Registre o resultado na descrição do PR. **Não** transforme isso em teste de CI — base de QA não é dependência de pipeline.

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] 7 arquivos novos de serviço/controller + 5 entidades Delphi novas
- [ ] `mb-controller.module.ts` alterado **só** com +1 import (Exceção A)
- [ ] 3 patterns respondendo; `set-app-only` **não** implementado (é do T8)
- [ ] ACL respeitada — entidade Delphi não cruza a fronteira do bus
- [ ] harness MSSQL Testcontainers bootstrapado e reaproveitável pelo T8
- [ ] todas as asserções acima verdes
- [ ] validação manual contra QA registrada no PR
- [ ] ponteiro de `ec010.types`/`ec016.message.bus` bumpado para o commit do T0 **já em `devel`**
- [ ] revisão `fable` limpa · PR para `devel`
