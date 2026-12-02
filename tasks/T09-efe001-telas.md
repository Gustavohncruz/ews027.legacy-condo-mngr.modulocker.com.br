# T9 — efe001: telas "Importação de Legado" e "Pipeline de Importação"

| | |
|---|---|
| **Serviço** | `efe001.global.modulocker.com.br` (React) |
| **Modelo** | `sonnet` — a estrutura de telas está fechada na §7.1/T9; é seguir o padrão de páginas do front |
| **Revisor** | `fable` |
| **Onda** | W3 |
| **Depende de** | T4 |
| **Bloqueia** | T11 |
| **Proposta** | §7.1/T9, §5.8.1 (tipos de pendência), §5.8.2 (agrupamento), §2.4 (destino da configuração) |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Worktree

```bash
SVC=/home/devel/core/efe001.global.modulocker.com.br
WT=/home/devel/core/wt-efe001-import-legado
BR=feat/import-legado-efe001

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && yarn install
```

---

## Arquivos novos

```
src/pages/condominiums/legacy-import/                 # "Importação de Legado"
  ├── index.tsx
  ├── listing/index.tsx
  ├── components/filters.tsx                          # Ativos | Inativos | Importados
  ├── services/index.ts
  └── types/index.ts
src/pages/condominiums/import-pipeline/               # "Pipeline de Importação"
  ├── index.tsx
  ├── listing/index.tsx                               # agrupada por fase
  ├── details/index.tsx
  ├── details/sections/{condo,business-model,settings,complements,residents}.tsx
  ├── details/components/{issue-badge,item-editor,approve-toggle,setting-scope-tag}.tsx
  ├── services/index.ts
  └── types/index.ts
```

## Arquivo alterado — **Exceção A** (protocolo §2)

- `src/routes/index.tsx` — **+2 rotas** sob `<Route path="condominiums">`. Só acréscimo.

---

## Comportamento

### Aba **Configurações** (a mais específica)

Itens agrupados **pelo destino da §2.4**: `Modulocker (local-settings)` × `Condomínio`. Para cada item:
- valor legado **read-only** ao lado do valor proposto **editável**
- quando houver `SettingDraftDivergence`, mostrar **os dois lados** (backend × device) e deixar o operador escolher

### `item-editor`
Campo editável ao lado do valor legado read-only. É por aqui que o operador preenche CNPJ, endereço e demais Blockers preenchíveis — o `PATCH /legacy-import/items/:id` do T4 revalida e fecha a issue sozinho.

### `issue-badge` — três estados visualmente distintos (§5.8.1)
1. **Blocker preenchível** — o operador precisa **digitar** o valor; não existe botão "resolver"
2. **Blocker de decisão** — o operador **resolve** com justificativa
3. **Warning** — informativo, não trava o `confirm`

**Não ofereça "marcar como resolvido" em Blocker preenchível.** O backend rejeita (T4), e oferecer o botão só gera erro na cara do operador.

### Agrupamento por causa raiz (§5.8.2)
`ResidentPhoneShared` dispara **em massa** — 618 usuários / 122 telefones em QA. Agrupe por telefone; não renderize 618 badges.
`CondoOwnerMissing` arrasta CNPJ, razão social e endereço de uma vez — mostre como **uma** causa, não quatro pendências soltas.

### Menu
O menu é derivado das `pages` do perfil (`useNavigationList.ts:155-180`). As duas telas **só aparecem depois do T11**.
Filhos usam o marcador `#` no `name` da página (`MARKERS.CHILD`) ⇒ os registros são `condominiums#legacy_import` e `condominiums#import_pipeline`.

### Aviso operacional (§8, riscos)
Sinalizar na tela: **não rodar `POST /condo-management/synch` com pipelines abertas** — o `condominios.processor.ts` (sync antigo) sobrescreveria o condomínio importado.

---

## Validação — Testcontainers **não se aplica**

efe001 é React; não há banco a containerizar (protocolo §5.4). O que substitui, e é obrigatório:

- [ ] `yarn build` verde
- [ ] `yarn lint` verde
- [ ] testes de componente no padrão já existente no repositório (há specs em `feature/configure-jest` / `feature/run-tests-pipeline`) para: `issue-badge` renderizando os 3 estados; `item-editor` emitindo o `PATCH` com o `targetData` correto; `filters` alternando Ativos/Inativos/Importados
- [ ] **validação manual contra o backend do T4**, registrada no PR com evidência: criar pipeline, ver as seções, preencher um CNPJ e observar a issue fechar, tentar `confirm` com Blocker aberto e ver a recusa

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] 2 telas completas, com as 5 seções de detalhe
- [ ] aba Configurações agrupada por destino da §2.4, com os dois lados na divergência
- [ ] `issue-badge` distingue os 3 tipos; Blocker preenchível **sem** botão de resolver
- [ ] `ResidentPhoneShared` e `CondoOwnerMissing` agrupados por causa raiz
- [ ] `src/routes/index.tsx` alterado **só** com +2 rotas
- [ ] build e lint verdes; validação manual registrada no PR
- [ ] revisão `fable` limpa · PR para `devel`
