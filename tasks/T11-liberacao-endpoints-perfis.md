# T11 — Liberação de endpoints e páginas nos perfis

| | |
|---|---|
| **Serviço** | gateway + cadastro de perfis (sem worktree de código) |
| **Modelo** | `haiku` — mecânica pura, executada por skill |
| **Revisor** | `fable` |
| **Onda** | W5 — a última, com tudo já no ar |
| **Depende de** | T4, T9 |
| **Proposta** | §7.1/T11, §7.1/T9 (marcador `MARKERS.CHILD`) |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Objetivo

Sem esta task as telas do T9 **não aparecem no menu** e as rotas do T4 respondem 403. É o último passo antes de a importação ficar utilizável.

Execução via skill **`liberar-endpoint-perfil`**.

---

## O que cadastrar

### 1. Rotas no gateway

| Rota | Origem |
|---|---|
| `legacy-import/*` | T4 — todos os 12 endpoints da tabela de rotas |
| `condo-management/:id/settings` | T14 — `GET` e `PATCH` |

### 2. Páginas

Duas, ambas **filhas** de `condominiums`. Filhos usam o marcador `#` no `name` (`MARKERS.CHILD`, ver `useNavigationList.ts:155-180`):

- `condominiums#legacy_import` — "Importação de Legado"
- `condominiums#import_pipeline` — "Pipeline de Importação"

### 3. Perfis

Liberar as rotas e as duas páginas para **Backoffice** e **Devops**.

O controller do T4 declara `@UserHasProfile({ profiles: [backoffice] })` — o cadastro de perfil e o guard precisam concordar. Se divergirem, o endpoint responde 403 mesmo com a rota liberada.

---

## Sem worktree

Não há alteração de código. Se a skill exigir commit em algum repositório de configuração, siga o protocolo normal (branch a partir de `origin/devel`, PR para `devel`).

---

## Validação — Testcontainers **não se aplica**

É configuração de perfil/gateway (protocolo §5.4). Validação manual, com evidência no fechamento:

- [ ] usuário com perfil **Backoffice** vê as duas páginas no menu, sob "Condomínios"
- [ ] usuário com perfil **Devops** idem
- [ ] usuário com perfil **sem** liberação **não** vê as páginas e recebe **403** nas rotas `legacy-import/*`
- [ ] `GET /legacy-import/condos` responde 200 para perfil liberado
- [ ] `PATCH /condo-management/:id/settings` responde 200 para perfil liberado
- [ ] as páginas abrem e carregam dados reais do backend (T4), não tela em branco
- [ ] o marcador `#` foi usado — as páginas aparecem **aninhadas** sob Condomínios, não no primeiro nível

---

## Definition of Done

- [ ] 12 rotas de `legacy-import/*` + 2 de `condo-management/:id/settings` cadastradas
- [ ] 2 páginas criadas com `MARKERS.CHILD`
- [ ] liberadas nos perfis Backoffice e Devops
- [ ] guard `@UserHasProfile` do T4 e cadastro de perfil concordam
- [ ] todas as verificações manuais acima feitas, com evidência registrada
- [ ] revisão `fable` sobre a configuração aplicada
