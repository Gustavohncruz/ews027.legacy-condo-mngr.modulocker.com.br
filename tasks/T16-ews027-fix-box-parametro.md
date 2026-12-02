# T16 — ews027: fix do `determinarIdParametro`

| | |
|---|---|
| **Serviço** | `ews027.legacy-condo-mngr.modulocker.com.br` |
| **Modelo** | `sonnet` — a tabela-verdade está levantada; é aplicar e testar |
| **Revisor** | `fable` |
| **Onda** | fora das ondas |
| **Depende de** | — |
| **Status** | ⛔ **REQUER AUTORIZAÇÃO EXPLÍCITA DO USUÁRIO** |
| **Proposta** | §1.6.6 (tabela-verdade), §7.1 (nota: "não é escopo da importação") |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Por que está parada — duas razões independentes

1. **É edição pura de arquivo existente** — `box.helper.ts`, função `determinarIdParametro` (`box.helper.ts:10`). Não se enquadra na Exceção A do protocolo §2, que só permite acréscimo em array de módulo/constante.
2. **A própria proposta a declara fora de escopo** (§7.1, nota): *"T16 não é escopo da importação — é um bug pré-existente no sentido novo→legado, descoberto ao montar a tabela-verdade da §1.6.6."*

Ela entra na lista porque **afeta dado em produção**, não porque a importação precise dela. **Nenhuma task da pipeline depende do T16** — a importação lê a tabela-verdade **do banco** (`MLBOX.IDPARAMETRO` → `MLPARAMETRODETAIL`), não da função.

---

## ⚠️ Restrição de sequenciamento — mesmo se autorizada

> **Não rodar o T16 em paralelo com a validação do T1/T5 contra QA** (§7.1, nota da proposta).

Corrigir `determinarIdParametro` muda o `IDPARAMETRO` gravado em armários criados **depois** do fix. O snapshot do T1 passa a carregar `idParametro` (§6.4), e quem estiver conferindo dado de QA veria os valores mudarem no meio do teste.

**Sequencie, ou congele a base de teste antes.**

---

## O defeito (§1.6.6)

Dois problemas na mesma função, no sentido **novo → legado**:

1. `IDPARAMETRO = 7` está **invertido**
2. `isExclusiveForHandicap` **não chega ao Delphi**

A tabela-verdade correta está na §1.6.6 da proposta, validada contra o banco. Use-a como fonte — **não** reconstrua a lógica por raciocínio.

---

## Se autorizada

```bash
SVC=/home/devel/core/ews027.legacy-condo-mngr.modulocker.com.br
WT=/home/devel/core/wt-ews027-fix-box-parametro
BR=fix/box-parametro-handicap-mapping

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

**Antes de mudar qualquer linha, levante e registre:**

1. Quantos boxes em **produção** têm `IDPARAMETRO` gravado pelo caminho defeituoso? O fix corrige o futuro — o passado fica errado.
2. Um **backfill** é desejável, ou o dado errado deve permanecer para não alterar armários já operando? **Decisão do dono do produto, não sua.**
3. Quem mais consome `determinarIdParametro`? (`grep -rn determinarIdParametro src/`)

---

## Testes de integração

Reuse o harness MSSQL do T1 (protocolo §5.3).

- [ ] tabela-verdade da §1.6.6 coberta **inteira**: um caso por combinação de `isHandicap` × `isExclusiveForHandicap` × `isThermal`
- [ ] `IDPARAMETRO = 7` produz o valor correto — o caso invertido, explicitamente
- [ ] `isExclusiveForHandicap = true` **chega ao Delphi** — o caso que hoje se perde
- [ ] ida e volta: `flags → IDPARAMETRO → flags` é idempotente para todos os ids de `{1,2,7,8,9,10}`
- [ ] nenhum outro comportamento do `box.helper.ts` regrediu

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] **autorização explícita do usuário registrada** antes do primeiro commit
- [ ] confirmado que nenhuma validação T1/T5 contra QA está em curso
- [ ] os 3 levantamentos acima respondidos, no PR
- [ ] decisão sobre backfill tomada pelo dono do produto e registrada
- [ ] tabela-verdade da §1.6.6 coberta por teste
- [ ] revisão `fable` limpa · PR para `devel`
