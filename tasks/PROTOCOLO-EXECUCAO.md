# Protocolo de execução — Importação de Condomínios do Legado

Documento único, referenciado por **todas** as tasks (`T00`…`T17`). O que está aqui **não** se repete nos arquivos de task.

Fonte funcional: `PROPOSTA-IMPORTACAO-LEGADO.md` (raiz do ews027). As tasks apontam para as seções por número (§1.6, §5.4, …) — não duplicam o conteúdo.

---

## 0. Correções ao §7.0 da proposta

O bloco de protocolo da §7.0 está **errado neste ambiente**. O que vale é o que está abaixo.

| Item | §7.0 dizia | Verdade verificada em 2026‑07‑30 |
|---|---|---|
| Raiz dos serviços | `/home/devel/backend-ews/<serviço>` | **`/home/devel/core/<serviço>`** |
| Diretório de migration | `migration/migrations/2026XXXX/` para todos | **varia por serviço** — ver §4 |
| Criação de PR | não especificada | **`az`/`gh` não estão instalados** — ver §7 |

---

## 1. Convenção de worktree e branch

Toda task roda em worktree **apartada**, em branch nova criada **a partir de `origin/devel`**.

```bash
SVC=/home/devel/core/<serviço-completo>          # ex.: ews034.condo.modulocker.com.br
WT=/home/devel/core/wt-<slug>                    # ex.: wt-ews034-import-schema
BR=feat/<slug>                                   # ex.: feat/import-legado-schema-ews034

cd "$SVC"
git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel     # SEMPRE a partir de origin/devel
cd "$WT"
git submodule sync   --recursive
git submodule update --init --recursive
yarn install
```

> **Atenção:** vários serviços estão com o clone principal em `main` (ews005, ews008, ews033, ews034). Isso **não** importa — `git worktree add -b "$BR" "$WT" origin/devel` parte da ref remota, não do HEAD local. Só não pule o `git fetch origin --prune`.

Encerramento, a partir do repositório principal:
```bash
git worktree remove "/home/devel/core/wt-<slug>"
```

### 1.1. Quando a task altera submódulo (`ec010.types`, `ec016.message.bus`)

O submódulo vem *detached*. É preciso trazê-lo para uma branch antes de commitar:

```bash
cd "$WT/src/components/ec010.types.modulocker.com.br"
git fetch origin
git checkout -B "$BR" origin/devel
# ... alterações ...
git add -A && git commit -m "feat: ..." && git push -u origin "$BR"

cd "$WT"
git add src/components/ec010.types.modulocker.com.br    # bump do ponteiro
```

**Decisão de PR para o T0:** os submódulos `ec010.types` e `ec016.message.bus` abrem **2 PRs próprios** (um por repositório de componente). O **bump de ponteiro em cada serviço consumidor viaja dentro do PR de feature daquele serviço** (T1, T2, T5, T7, T13, T15) — não se abrem 6 PRs só de bump. Consequência operacional: **o T0 precisa estar mergeado em `devel` dos dois componentes antes** de qualquer task consumidora abrir PR, senão o ponteiro aponta para commit inexistente em `devel`.

---

## 2. Regra de arquivos existentes — e as exceções nomeadas

Regra do usuário: **não alterar services, controllers ou providers existentes.** Todo código novo entra em arquivo novo, em diretório novo, seguindo a estrutura do serviço.

Isso é factível para a lógica. Mas **registro em módulo/entidade é impossível sem tocar arquivo existente** — o TypeORM e o Nest exigem que a entidade e o módulo estejam nas listas. Por isso existe **uma única classe de exceção**, declarada aqui e enumerada arquivo a arquivo em cada task:

### Exceção A — *wiring append-only*

Permitido **exclusivamente**:
- acrescentar `import` no topo;
- acrescentar item a array de `entities`, `imports`, `providers`, `controllers` ou `exports`;
- acrescentar constante a um arquivo de constantes (`table-names.ts`, `endpoint-names.ts`, `message-bus-services.ts`).

Proibido no mesmo arquivo: alterar, remover ou reordenar item existente; mudar assinatura; mudar lógica.

Arquivos cobertos pela Exceção A, por task — **a lista é fechada**, o que não está aqui não pode ser tocado:

| Task | Serviço | Arquivo | Alteração permitida |
|---|---|---|---|
| T1 | ews027 | `src/common/mb-controllers/mb-controller.module.ts` | +1 import de módulo |
| T2 | ews034 | `src/application/const/table-names.ts` | +3 constantes |
| T2 | ews034 | `src/application/providers/database/database.module.ts` | +3 entidades |
| T4 | ews034 | `src/application/settings/endpoint-names.ts` | +1 constante `LegacyImport` |
| T4 | ews034 | `src/main.module.ts` (ou módulo de controllers) | +1 import de módulo |
| T5 | ews008 | `src/application/providers/database/*.ts` | +1 entidade (registry de template) |
| T5 | ews008 | módulo de mb-controllers | +1 import de módulo |
| T7 | ews006 | módulo de mb-controllers | +1 import de módulo |
| T13 | ews033 | `src/application/providers/database/database.provider.ts` | +1 entidade `LocalSettingsModel` |
| T13 | ews033 | módulo de mb-controllers | +1 import de módulo |
| T15 | ews005 | módulo de mb-controllers | +1 import de módulo |
| T0 | ec016 | `message-bus-services.ts` | +8 constantes |

### Exceção B — *coluna nova em entidade*

`condo.entity.ts` (T14, +15 `@Column`) e `resident-identifier.entity.ts` (T17, +1 `@Column`) são **entidades**, não services/controllers/providers. Acrescentar coluna é o único modo de mapear uma migration de `ADD COLUMN` no TypeORM. Está autorizado, com a mesma disciplina append-only. Executor: **não pare nessa dúvida.**

### Fora das exceções — tasks que **exigem autorização** antes de rodar

| Task | Por quê |
|---|---|
| **T10** | é edição pura de `src/common/mb-controllers/condo/condo.controller.ts` (ews027) — remover o `@MessagePattern` duplicado |
| **T16** | é edição pura de `box.helper.ts` (ews027) — corrigir `determinarIdParametro` |

Ambas estão **fora do caminho crítico da importação** e ficam paradas até o usuário autorizar explicitamente. A proposta já declara o T16 como fora de escopo (§7.1, nota).

---

## 3. Arquitetura — o que respeitar

Padrões da **§4** da proposta (ACL, Strategy/Template Method, Specification, Registry, Command/Handler, ec020.syncable, Facade, ec016.message.bus). Estrutura de diretório da **§4** para o ews034; para os demais, a estrutura já existente no serviço.

### 3.1. Estrutura de diretório por serviço — verificada em 2026‑07‑30

**Não uniformize.** Cada serviço tem a sua e ela é a que vale — inclusive quando o nome do mesmo conceito difere.

| Serviço | Raiz da camada | Diretório de syncables |
|---|---|---|
| ews005 | `src/common/` (`services`, `mb-controllers`, `models`, `providers`, `controllers`, `dto`, `subscribers`, …) | — (não usa) |
| ews006 | `src/application/` | **`application/syncable-services`** |
| ews008 | `src/application/` (`services`, `mb-controllers`, `models`, `providers`, `controllers`, `crons`, `bull-queues`, …) | **`application/synch-services`** |
| ews027 | `src/common/` (`services`, `mb-controllers`, `models`, `providers`, `controllers`, `cronjobs`, `listeners`, …) | **`common/synch-services`** |
| ews033 | `src/application/` | **`application/syncable-services`** |
| ews034 | `src/application/` (`services`, `mb-controllers`, `models`, `providers`, `controllers`, `crons`, `helpers`, `settings`, `const`) | **`application/sync-services`** |

Quatro grafias para a mesma ideia (`sync-`, `synch-`, `syncable-`) — copie a do serviço em que você está, não a do arquivo de task ao lado.

Regras de negócio **R1–R10** (§3) são invioláveis. As de maior risco:

- **R2** — a análise nunca escreve no destino. Nem no MSSQL, nem no PG de destino.
- **R4** — nada de write-back para o Delphi durante a importação. `UnitKindService.create` / `UnitKindValueService.create` **destroem** `UUIDTIPOCOMPLEMENTO` via `SyncDelphiCreatecondoService` → appliers gravam **por repositório**.
- **R6** — a ordem de aplicação é dependência dura.
- **R7** — encomenda histórica não passa pela FSM do ews006.
- **R9** — nenhuma chave de configuração é descartada em silêncio.

**Comunicação entre serviços é sempre por `ec016.message.bus`** (RabbitMQ `@MessagePattern`). Nunca HTTP direto entre serviços.

**CLAUDE.md do serviço tem precedência** sobre este documento quando houver conflito. Existem em **ews006** e **ews033** — leia antes de codar. O do ews006 obriga, adicionalmente, a reler o `README.md` § "PREMISSAS DE ARQUITETURA" **antes de qualquer commit ou push** (o executor deve ler o arquivo; não confie em paráfrase).

---

## 4. Migrations — convenção por serviço

Toda alteração de banco é por migration, no molde já existente no serviço. **Nunca `synchronize: true` em código de produção.**

| Serviço | Diretório | Formato da data | Assinatura do `setOwner` | Role |
|---|---|---|---|---|
| ews005 | `migration/migrations/AAMMDD/` | `260721` (6 díg.) | `setOwner(qr, 'ews005', [tabelas])` | `ews005` |
| ews006 | `migration/migrations/AAMMDD/` | `260720` (6 díg.) | `setOwner(qr, [tabelas])` — role vem de `DATABASE_USER` | `ews006` |
| ews008 | `migration/migrations/AAAAMMDD/` | `20260713` (8 díg.) | `setOwner(qr, 'ews005', [tabelas])` | **`ews005`** — o ews008 **compartilha o banco do ews005**; não existe database `ews008` (§1.6, nota de fontes) |
| ews033 | `migration/migrations/AAMMDD/` | `260713` (6 díg.) | `setOwner(qr, [tabelas])` — role vem de `DATABASE_USER` | `ews033` |
| ews034 | `migration/migrations/AAAAMMDD/` | `20260721` (8 díg.) | `setOwner(qr, 'ews034', [tabelas])` | `ews034` |
| ews027 | `migration/postgres/migrations/` **ou** `migration/sqlserver/migrations/AAAAMMDD/` | conforme o alvo | — | — |

**Sem `setOwner` o app quebra em runtime** com `permission denied for table …`: as migrations rodam como admin do RDS e o app conecta com a role do serviço. Vale para tabela, sequence e index criados.

Molde de referência (ews034): `migration/migrations/20260721/1785500000000-add-legacy-synched-to-resident-identifier.ts` — `ALTER TABLE … ADD COLUMN IF NOT EXISTS … DEFAULT …`, `down` simétrico, `setOwner` nos dois sentidos, `TableNames` importado de `src/application/const/table-names`.

Para criação de tabela: `queryRunner.createTable` + `TableIndex`, enums via `migration/enum-helper.ts` (existe em ews005, ews008, ews034 e ews027).

Colunas novas **sempre com `DEFAULT` e sem `NOT NULL` retroativo** — sem backfill, sem downtime.

---

## 5. Testes de integração com Testcontainers

**Todo método entregue tem teste de integração rodando contra infraestrutura real via Testcontainers.** Não vale mock de banco. Não vale afirmar "está funcional" sem o teste verde — regra do CLAUDE.md do ews006, adotada para todas as tasks.

### 5.1. Estado atual por serviço

| Serviço | Testcontainers | Convenção existente |
|---|---|---|
| ews006 | ✅ `@testcontainers/postgresql` + `redis` (11.14) | `src/test/integration/*.integration.spec.ts` + `src/test/fixtures/ews006-test-harness.ts` |
| ews008 | ✅ `@testcontainers/postgresql` + `redis` (11.2) | seguir a do repositório |
| ews033 | ✅ `@testcontainers/postgresql` (11.14) | seguir a do repositório |
| ews034 | ✅ `@testcontainers/postgresql` + `redis` (11.2) | `test/integration-test-setup.ts` + `test/jest-e2e.json` + `test/controllers/*.e2e-spec.ts` |
| **ews005** | ❌ **ausente** | **T15 bootstrapa** (§5.2) |
| **ews027** | ❌ **ausente** | **T1 bootstrapa, com MSSQL** (§5.3) |
| efe001 | ❌ (React) | não se aplica — ver §5.4 |

**Copie a convenção do próprio serviço**, não a de outro. As duas coexistem no mesh e ambas são válidas.

### 5.2. Bootstrap em ews005 (escopo do T15)

Acrescentar a `devDependencies`: `testcontainers`, `@testcontainers/postgresql`. Criar o harness no molde do ews034 (`test/integration-test-setup.ts`): container `postgres:15`, exportar `POSTGRES_*` para `process.env`, `CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`, rodar as migrations reais do serviço para montar o schema, limpar entre testes.

### 5.3. Bootstrap em ews027 — MSSQL (escopo do T1)

O ews027 lê o **Delphi, que é MSSQL**. Postgres não serve.

- Dependência: `@testcontainers/mssqlserver` (imagem `mcr.microsoft.com/mssql/server:2022-latest`).
- **`ACCEPT_EULA=Y` é obrigatório** e a imagem é pesada (~1.5 GB) — o primeiro `yarn test` puxa o layer. Custo conhecido e aceito.
- **O schema legado não existe em migration.** Verificado: `migration/sqlserver/migrations/260406/1775498410333-big-bang.ts` cria **só** `tbl_900_syncable_entities` e `tbl_901_syncable_attempt_errors`.
  ⇒ O harness monta o schema com um `DataSource` de teste com **`synchronize: true`** sobre as 36 entidades de `src/common/models/delphi/**/*.entity.ts`, e semeia dado sintético. `synchronize` é **exclusivo do harness de teste** — jamais no runtime.
- Dado sintético, nunca base de QA como dependência de CI. Quando a task pedir validação contra QA (T1), ela é **manual e complementar**, registrada no PR — não é o teste automatizado.

### 5.4. Onde Testcontainers **não** se aplica

| Task | Por quê | O que substitui |
|---|---|---|
| **T0** | `ec010.types` é só tipo/interface; `ec016.message.bus` é cliente tipado. Não há runtime a exercitar | `tsc --noEmit` nos dois componentes **e** build (`yarn build`) verde nos 6 serviços consumidores com o ponteiro bumpado |
| **T9** | efe001 é React — não há banco | build (`yarn build`) + lint verdes; validação manual das telas contra o backend do T4 |
| **T11** | é configuração de perfil/gateway, via skill | verificação manual: rota responde para o perfil liberado e 403 para os demais |

Declare isso no PR. Não invente container onde não há o que containerizar.

---

## 6. Revisão com fable5 — obrigatória antes do PR

Ao final de **toda** task, antes de abrir o PR, roda-se uma revisão com o modelo **fable5**, com o diff completo da branch em mãos.

```bash
cd "$WT"
git diff origin/devel...HEAD > /tmp/review-<slug>.diff
```

Checklist que a revisão fable5 **deve** cobrir — o revisor responde item a item, com evidência:

1. **Aderência arquitetural** — os padrões da §4 foram usados? Alguma camada nova desnecessária? Acoplamento indevido entre serviços (HTTP direto em vez de bus)?
2. **Regra de arquivos existentes** — o diff toca algum arquivo fora da lista da **Exceção A/B** deste protocolo? Se sim, é violação: barrar.
3. **R1–R10** — em especial R2 (análise não escreve), R4 (sem write-back Delphi), R6 (ordem), R7 (sem FSM), R9 (nada descartado).
4. **Migration** — está no diretório e no formato do serviço? Tem `setOwner` com a role correta? `down` é simétrico? Colunas novas têm `DEFAULT` e não têm `NOT NULL` retroativo?
5. **Testes** — existe teste de integração com Testcontainers cobrindo caminho feliz **e** as exceções listadas na DoD da task? Os testes **rodaram e passaram**? (Regra global do usuário: **nunca alterar teste para entregar a task.** Se o teste não passa, corrija o código.)
6. **Estrutura de diretório** — os arquivos novos estão nos diretórios que o serviço usa (`application/services/…`, `application/models/…`, `common/mb-controllers/…`)?
7. **CLAUDE.md do serviço** — quando existir (ews006, ews033), as premissas foram respeitadas?

Achado de severidade alta ⇒ corrige e **repete a revisão**. O PR só abre com a revisão limpa. Cole o resumo da revisão na descrição do PR.

---

## 7. Abertura do PR no Azure DevOps — **pré-requisito não satisfeito pelo ambiente**

Coordenadas, extraídas do remote (`git@ssh.dev.azure.com:v3/modulocker/Modulocker-API-Core/<repo>`):

- organização: **`modulocker`**
- projeto: **`Modulocker-API-Core`**
- repositório: nome do serviço
- **target branch: `devel`** (nunca `main`)

**Verificado em 2026‑07‑30: `az` e `gh` não estão instalados e não há PAT no ambiente.** Nenhum comando de criação automática de PR pode ser prometido. As três vias, em ordem de preferência:

**(a) — funciona hoje, sem instalar nada.** O push imprime a URL de criação do PR:
```bash
cd "$WT"
git push -u origin "$BR"
# a saída traz:
#   remote: Create a pull request for '<branch>' on Azure DevOps by visiting:
#   remote:   https://dev.azure.com/modulocker/Modulocker-API-Core/_git/<repo>/pullrequestcreate?sourceRef=<branch>&targetRef=devel
```
Capture a URL da saída do push e registre-a no fechamento da task. A criação em si é um clique.

**(b) — automação via `az`, exige instalação + PAT.**
```bash
# pré-requisito, uma vez:
#   curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
#   az extension add --name azure-devops
#   export AZURE_DEVOPS_EXT_PAT=<PAT com escopo Code (read, write, manage)>
az repos pr create \
  --organization https://dev.azure.com/modulocker \
  --project Modulocker-API-Core \
  --repository <repo> \
  --source-branch "$BR" --target-branch devel \
  --title "<T##> <título>" --description-file /tmp/pr-<slug>.md
```

**(c) — REST API com PAT** (`curl` e `jq` existem no ambiente):
```bash
curl -sS -u ":$AZURE_DEVOPS_PAT" -H 'Content-Type: application/json' \
  -d "{\"sourceRefName\":\"refs/heads/$BR\",\"targetRefName\":\"refs/heads/devel\",\"title\":\"...\",\"description\":\"...\"}" \
  "https://dev.azure.com/modulocker/Modulocker-API-Core/_apis/git/repositories/<repo>/pullrequests?api-version=7.1"
```

> **Ação pendente do usuário:** para que o passo de PR seja automatizável, é preciso **instalar o `az` com a extensão `azure-devops` e disponibilizar um PAT** (ou fornecer o PAT para a via `c`). Enquanto isso não existir, toda task fecha pela via **(a)** — push + URL registrada.

### 7.1. Descrição do PR — conteúdo mínimo

```markdown
## <T##> — <título>
Proposta: `PROPOSTA-IMPORTACAO-LEGADO.md` §<seções>  ·  Task: `tasks/<arquivo>.md`

### O que entra
- ...

### Arquivos existentes tocados
- <arquivo> — Exceção A (wiring append-only): <o que foi acrescentado>
  (ou: "nenhum")

### Testes
- <spec> — <o que asserta> — ✅ verde
- comando: `yarn test <...>`

### Revisão fable5
<resumo dos 7 itens do checklist do protocolo §6>

### Depende de
- T## (mergeado em devel? sim/não)
```

---

## 8. Definition of Done — comum a todas as tasks

Uma task só está pronta quando **todos** os itens abaixo são verdadeiros:

1. Worktree criada a partir de `origin/devel`, branch com o nome definido na task.
2. Nenhum arquivo existente tocado além da lista da Exceção A/B (§2).
3. Estrutura de diretório do serviço respeitada (§3).
4. Alteração de banco só por migration, no padrão do serviço, com `setOwner` (§4).
5. Testes de integração com Testcontainers escritos, **rodando e verdes**, cobrindo o caminho feliz e as asserções específicas listadas na task (§5). Nenhum teste existente foi alterado.
6. `yarn build` e `yarn lint` verdes.
7. Revisão fable5 executada, checklist da §6 respondido, achados altos corrigidos.
8. Branch pushada e PR aberto (ou URL de criação registrada) contra `devel` (§7).
9. Task marcada no `tasks/README.md` com o link do PR.

**Nunca** afirmar que a implementação "está funcional" ou "estável" sem teste de integração verde contra infra real. Sem teste, o correto é dizer que **ainda não foi validado**.
