# Plano de execução — Importação de Condomínios do Legado Delphi

Derivado de `PROPOSTA-IMPORTACAO-LEGADO.md` (raiz do ews027), analisada em 2026‑07‑30.

**Antes de executar qualquer task, leia `PROTOCOLO-EXECUCAO.md`.** Ele carrega worktree, branch, regra de arquivos existentes, migrations, Testcontainers, revisão fable5, PR e Definition of Done. Os arquivos de task só trazem o que é específico deles.

---

## 1. Como cada task roda

```
worktree apartada  →  branch nova a partir de origin/devel  →  implementação
   →  testes de integração (Testcontainers) verdes  →  revisão fable5
   →  PR para devel no Azure DevOps  →  marcar aqui
```

Invariantes, em uma linha cada:

- **Arquitetura do projeto preservada** — padrões da §4 da proposta; estrutura de diretório de cada serviço.
- **Nada de alterar service, controller ou provider existente** — só as exceções nomeadas de *wiring* do protocolo §2, com lista fechada.
- **Testes de integração com Testcontainers** — obrigatórios; e **nunca alterar teste para entregar a task**.
- **Banco só por migration**, no padrão do repositório, com `setOwner`.
- **PR sempre contra `devel`**, nunca `main`.

---

## 2. Tabela de tasks

| # | Arquivo | Serviço | Modelo | Revisor | Depende de | Status |
|---|---|---|---|---|---|---|
| **T0** | [`T00-contratos-ec010-ec016.md`](T00-contratos-ec010-ec016.md) | ec010.types + ec016.message.bus | `opus` | `fable` | — | ⬜ |
| **T1** | [`T01-ews027-leitor-legado.md`](T01-ews027-leitor-legado.md) | ews027 | `opus` | `fable` | T0 | ⬜ |
| **T2** | [`T02-ews034-schema-pipeline.md`](T02-ews034-schema-pipeline.md) | ews034 | `sonnet` | `fable` | T0 | ⬜ |
| **T3** | [`T03-ews034-fase-analise.md`](T03-ews034-fase-analise.md) | ews034 | `opus` | `fable` | T1, T2, T15 | 🔒 D7 |
| **T4** | [`T04-ews034-rest-curadoria.md`](T04-ews034-rest-curadoria.md) | ews034 | `sonnet` | `fable` | T2 | ⬜ |
| **T5** | [`T05-ews008-import-device.md`](T05-ews008-import-device.md) | ews008 | `opus` | `fable` | T0 | ⬜ |
| **T6** | [`T06-ews034-fase-aplicacao.md`](T06-ews034-fase-aplicacao.md) | ews034 | `opus` | `fable` | T3, T4, T5, T13, T14, T17 | ⬜ |
| **T7** | [`T07-ews006-import-encomendas.md`](T07-ews006-import-encomendas.md) | ews006 | `opus` | `fable` | T0 | ⬜ |
| **T8** | [`T08-ews027-app-only.md`](T08-ews027-app-only.md) | ews027 | `sonnet` | `fable` | T0, **T1 mergeada** | ⬜ |
| **T9** | [`T09-efe001-telas.md`](T09-efe001-telas.md) | efe001 | `sonnet` | `fable` | T4 | ⬜ |
| **T10** | [`T10-ews027-fix-message-pattern.md`](T10-ews027-fix-message-pattern.md) | ews027 | `haiku` | `fable` | — | ⛔ autorização |
| **T11** | [`T11-liberacao-endpoints-perfis.md`](T11-liberacao-endpoints-perfis.md) | gateway/perfis | `haiku` | `fable` | T4, T9 | ⬜ |
| **T12** | [`T12-padrao-testes-integracao.md`](T12-padrao-testes-integracao.md) | transversal | `sonnet` | `fable` | — | 📖 padrão |
| **T13** | [`T13-ews033-local-settings.md`](T13-ews033-local-settings.md) | ews033 | `opus` | `fable` | T0 | ⬜ |
| **T14** | [`T14-ews034-condo-settings.md`](T14-ews034-condo-settings.md) | ews034 | `sonnet` | `fable` | T2 | ⬜ |
| **T15** | [`T15-ews005-draft-settings-reader.md`](T15-ews005-draft-settings-reader.md) | ews005 | `sonnet` | `fable` | T0 | ⬜ |
| **T16** | [`T16-ews027-fix-box-parametro.md`](T16-ews027-fix-box-parametro.md) | ews027 | `sonnet` | `fable` | — | ⛔ autorização |
| **T17** | [`T17-ews034-resident-legacyid.md`](T17-ews034-resident-legacyid.md) | ews034 | `sonnet` | `fable` | — | ⬜ |

Legenda: ⬜ pronta para executar · 🔒 bloqueada por decisão · ⛔ requer autorização (altera arquivo existente) · 📖 documento de padrão, não gera PR

**Critério de modelo** (§7.1 da proposta): `opus` onde há decisão de modelagem ou risco de corromper dado legado (T0, T1, T3, T5, T6, T7, T13); `sonnet` onde a forma já está definida e o trabalho é seguir molde existente (T2, T4, T8, T9, T12, T14, T15, T16, T17); `haiku` para mecânica pura (T10, T11). `fable` revisa **todas**, sem exceção.

> `fable` na coluna Revisor **é o fable5** — é o identificador do modelo na ferramenta de agentes. Mesma coisa, nome curto.

---

## 3. Ondas de execução

Dentro de uma onda, as tasks são independentes e **rodam em paralelo**, cada uma na sua worktree. Uma onda só começa quando a anterior está mergeada em `devel`.

```
W0 ─ T0                                    contratos (bloqueia quase tudo)
     T17                                   independente, pode ir junto
      │
W1 ─ T1 · T2 · T5 · T7 · T13 · T15         6 tasks em paralelo
      │
W2 ─ T4 · T14                              dependem do T2
     T8                                    depende do T1 mergeado
      │
W3 ─ T3 · T9                               T3 depende de T1+T2+T15 · T9 de T4
      │
W4 ─ T6                                    fase de aplicação — fecha a pipeline
      │
W5 ─ T11                                   liberação de perfis, com tudo no ar

fora da onda ─ T10 · T16   (parados, aguardando autorização)
               T12         (padrão consultado por todas)
```

> **T8 saiu da W1 e depende do T1 mergeado**, ao contrário do que a §7.1 da proposta indica (`Depende de: T0`). O handler `bus-legacy-import-set-app-only` mora no controller **criado pelo T1** (`src/common/mb-controllers/legacy-import/legacy-import.controller.ts`). Rodando em paralelo, as duas branches criariam o mesmo arquivo — conflito garantido.
>
> Com o T1 já em `devel`, o T8 parte de `origin/devel` na **sua própria worktree**, como toda task, e o arquivo já existe: acrescentar um `@MessagePattern` a ele é o caso ordinário.

> **Não rodar o T16 em paralelo com validação do T1/T5 contra QA** (§7.1, nota da proposta): corrigir `determinarIdParametro` muda o `IDPARAMETRO` gravado em armários criados **depois** do fix, e quem estiver conferindo dado de QA veria os valores mudarem no meio do teste. Sequencie, ou congele a base de teste antes.

### Ordem de merge do T0

O T0 abre **2 PRs** — um em `ec010.types`, outro em `ec016.message.bus`. Os dois precisam estar em `devel` **antes** de qualquer task da W1 abrir PR, porque o bump de ponteiro de submódulo viaja dentro do PR de feature de cada serviço (protocolo §1.1).

---

## 4. Portões abertos

| # | Portão | Bloqueia | Situação |
|---|---|---|---|
| **D7** | Chave de configuração de escopo `condo` com valores divergentes entre MCMs do mesmo condomínio. Default proposto: valor do MCM ativado mais recentemente (`MLMCM.DHATIVACAO`) + `SettingConflictAcrossModulockers` (Warning) | **T3** | ⏳ aguardando confirmação do dono do produto |
| **§5.6.7** | 6 dos 17 status de `MLSTTRANSACAO` sem step definido | **T7** (não bloqueia) | ✅ T7 segue com o default documentado — "nenhum step + `DeliveryStatusUnmapped`". Fechá-los depois é ajuste de uma linha na tabela |
| **T8 residual** | `MLMCM.MANAGEMENTNODEJS` também existe em `MLUSUARIO`. Se o Delphi consultar a coluna **por usuário**, o T8 precisa marcar os usuários do install junto | **T8** (não bloqueia) | ⏳ confirmar antes de fechar o PR do T8 |
| **PR automático** | `az`/`gh` não instalados e sem PAT no ambiente | passo de PR de **todas** | ⏳ ação do usuário — protocolo §7 |

D1, D2, D3, D4, D5 e D6 já estão resolvidos na proposta (T8, §1.6, §5.6, §5.7, §5.8 e §2.1) — não são portões.

---

## 5. Conflitos com a proposta, já resolvidos neste plano

Pontos em que a §7 da proposta contradiz as regras desta execução. Os arquivos de task já trazem a versão corrigida:

| Onde | Proposta dizia | Este plano |
|---|---|---|
| §7.0 | serviços em `/home/devel/backend-ews/` | **`/home/devel/core/`** — verificado |
| §7.0 | migration em `migration/migrations/2026XXXX/` para todos | convenção **por serviço** — protocolo §4 |
| **T15** | alterar `draft-settings.service.ts` + `draft-settings.controller.ts` | **service e mb-controller novos** em `legacy-import/` — não toca arquivo existente |
| T1 | lista de arquivos sem entidades Delphi novas | **+5 entidades**: `MLLOGTRANSACAO`, `MLSTTRANSACAO`, `MLMODELONEGOCIO`, `MLOPERACAO`, `MLSTMODELONEGOCIO` — nenhuma existe em `src` |
| T1/T8 | testes com Testcontainers | ews027 **não tem** Testcontainers e o banco é **MSSQL**; e o schema legado **não está em migration** — T1 bootstrapa o harness |
| T15 | testes com Testcontainers | ews005 **não tem** Testcontainers — T15 bootstrapa o harness |
| T0, T9, T11 | "Testcontainers em toda task" | não se aplica — validação substituta declarada no protocolo §5.4 |
| T10, T16 | tasks normais | **edição pura de arquivo existente** ⇒ paradas até autorização |
| T12 | task paralela de testes | **não é task** — virou padrão compartilhado; as asserções foram distribuídas nas DoD de cada task |

---

## 6. Registro de execução

Preencher conforme as tasks fecham.

| # | Branch | Worktree | PR | Revisão fable5 | Merge em devel |
|---|---|---|---|---|---|
| T0 | | | | | |
| T1 | | | | | |
| T2 | | | | | |
| T3 | | | | | |
| T4 | | | | | |
| T5 | | | | | |
| T6 | | | | | |
| T7 | | | | | |
| T8 | | | | | |
| T9 | | | | | |
| T11 | | | | | |
| T13 | | | | | |
| T14 | | | | | |
| T15 | | | | | |
| T17 | | | | | |
