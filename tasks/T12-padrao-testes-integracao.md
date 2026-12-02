# T12 — Padrão de testes de integração com Testcontainers

| | |
|---|---|
| **Escopo** | transversal — **não é uma task com PR** |
| **Modelo** | `sonnet` (quando for preciso evoluir este padrão) |
| **Revisor** | `fable` |
| **Onda** | consultado por todas |
| **Proposta** | §7.1/T12 |

---

## Por que não é uma task

A §7.1 da proposta lista o T12 como task paralela ("dentro de cada worktree", "por task"). Isso não fecha: teste que roda *dentro da worktree de outra task* **é** parte daquela task, não uma entrega separada. Uma task não pode estar pronta com o teste pendente em outro lugar.

**Resolução:** as asserções específicas da §7.1/T12 foram **distribuídas na Definition of Done de cada task** (T1, T3, T4, T5, T6, T7, T8, T13, T14, T17). Este arquivo fica como o **padrão compartilhado** que todas consultam.

---

## Regra inegociável

> **Todo método entregue tem teste de integração rodando contra infraestrutura real via Testcontainers.**
> Mock de banco não conta. Compilar não conta. Ausência de erro em runtime não conta.

E, do CLAUDE.md do ews006, adotada para todas as tasks:

> **Nunca** afirmar que uma implementação "está funcional", "está estável" ou "está ok" sem que o caminho feliz **e as principais exceções** tenham sido validados por teste de integração rodando contra infra real (mínimo: Postgres + Redis). Sem os testes, dizer explicitamente que **ainda não foi validado**.

E a regra global do usuário:

> **Nunca alterar os testes para entregar a task.** Teste vermelho é código errado, não teste errado. Corrija o código.

---

## Estado por serviço

| Serviço | Testcontainers | Convenção | Ação |
|---|---|---|---|
| ews006 | ✅ `@testcontainers/postgresql` + `redis` 11.14 | `src/test/integration/*.integration.spec.ts` + `src/test/fixtures/ews006-test-harness.ts` | reusar |
| ews008 | ✅ `@testcontainers/postgresql` + `redis` 11.2 | seguir o repositório | reusar |
| ews033 | ✅ `@testcontainers/postgresql` 11.14 | seguir o repositório | reusar |
| ews034 | ✅ `@testcontainers/postgresql` + `redis` 11.2 | `test/integration-test-setup.ts` + `test/jest-e2e.json` + `test/controllers/*.e2e-spec.ts` | reusar |
| **ews005** | ❌ ausente | — | **T15 bootstrapa** (Postgres) |
| **ews027** | ❌ ausente | — | **T1 bootstrapa** (**MSSQL**) |
| efe001 | ❌ (React) | — | não se aplica |

**Copie a convenção do próprio serviço.** As duas (`test/` do ews034 e `src/test/` do ews006) coexistem no mesh e ambas são válidas. Não uniformize — isso viraria alteração em arquivo existente de outra task.

---

## Molde Postgres + Redis (referência: ews034)

`test/integration-test-setup.ts`:
- `new PostgreSqlContainer('postgres:15').withDatabase('testdb').withUsername('testuser').withPassword('testpass').start()`
- `new RedisContainer('redis:7-alpine').start()`
- exporta `POSTGRES_HOST/PORT/USER/PASS/DB` e `REDIS_HOST/PORT` para `process.env`
- `CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`
- **roda as migrations reais** do serviço para montar o schema — não `synchronize`
- limpa o banco entre testes
- `jest-e2e.json` com `testTimeout: 30000` e `moduleNameMapper` de `^src/(.*)$`

## Molde MSSQL (ews027 — T1)

- `@testcontainers/mssqlserver`, imagem `mcr.microsoft.com/mssql/server:2022-latest`
- **`ACCEPT_EULA=Y` obrigatório**; layer de ~1.5 GB no primeiro run
- **o schema legado não está em migration** — `migration/sqlserver/migrations/260406/1775498410333-big-bang.ts` cria só `tbl_900_syncable_entities` e `tbl_901_syncable_attempt_errors`
- ⇒ `DataSource` **de teste** com `synchronize: true` sobre `src/common/models/delphi/**/*.entity.ts` (36 existentes + 5 novas do T1), e seed sintético
- **`synchronize` é exclusivo do harness.** `migration/sqlserver/typeorm.config.ts` mantém `synchronize: false`

---

## Regras de dado de teste

1. **Dado sintético, sempre.** Base de QA nunca é dependência de CI.
2. Quando a proposta pedir validação contra QA (T1, T5), ela é **manual e complementar**, registrada na descrição do PR.
3. **Não confie no dado de QA como amostra.** Dois casos documentados onde ele engana:
   - T8 — 8 dos 9 MCMs de QA já estão com `MANAGEMENTNODEJS = 1`; o teste **precisa forçar `0` antes** ou passa sem exercitar nada
   - T7 — QA só tem os status `{0,4,5,8}` e 9.321 das 9.324 transações têm um único log; o teste **precisa** de dado sintético cobrindo os 17 status

---

## Asserções transversais — toda task que grava dado

Independente da task, verifique:

- [ ] **R2** — durante a análise, `COUNT(*)` nas tabelas de destino é idêntico antes e depois
- [ ] **R3** — reaplicar duas vezes produz os mesmos ids e zero duplicata
- [ ] **R4** — nenhum syncable `*Delphi*` (`SyncDelphiCreatecondo`, `SyncUnitsDelphi`, `SyncResidentDelphi`, `SyncDelphiCreateDevice`) na `tbl_900` durante o apply
- [ ] **R9** — nenhuma chave de configuração desapareceu entre origem e destino
- [ ] **migration** — `up → down → up` limpo; owner correto em `pg_tables.tableowner`

---

## Mapa das asserções da §7.1/T12

Cada linha original da §7.1/T12 vive agora na DoD da sua task:

| §7.1/T12 | Onde está |
|---|---|
| T1 — snapshot completo, sem filtros herdados | `T01-ews027-leitor-legado.md` |
| T3 — um cenário por `IssueKind`, 151 chaves, dedup de unidade | `T03-ews034-fase-analise.md` |
| T4 — CNPJ preenchível, `resolve` rejeitado em preenchível, install sem owner | `T04-ews034-rest-curadoria.md` |
| T5 — serial preservado, aceites A1/A2/A3 da §1.6.8 | `T05-ews008-import-device.md` |
| T6 — ponta a ponta, idempotência, zero syncable Delphi, `legacyId` | `T06-ews034-fase-aplicacao.md` |
| T7 — 17 status, `order` denso, trilha não-monotônica, zero FSM | `T07-ews006-import-encomendas.md` |
| T8 — forçar `0` antes, isolamento por install, `resolution` | `T08-ews027-app-only.md` |
| T13 — `businessModel = Condo` coagido, `logicalUnits`, união de chaves | `T13-ews033-local-settings.md` |
| T14 — `PATCH` de configuração **não** cria syncable de grupo | `T14-ews034-condo-settings.md` |
| T17 — N nulos permitidos, valor repetido rejeitado, `ResidentMultipleUnits` | `T17-ews034-resident-legacyid.md` |
