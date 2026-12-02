# T10 — ews027: fix do `@MessagePattern` duplicado

| | |
|---|---|
| **Serviço** | `ews027.legacy-condo-mngr.modulocker.com.br` |
| **Modelo** | `haiku` — mecânica pura, uma decisão e duas linhas |
| **Revisor** | `fable` |
| **Onda** | fora das ondas |
| **Depende de** | — |
| **Status** | ⛔ **REQUER AUTORIZAÇÃO EXPLÍCITA DO USUÁRIO** |
| **Proposta** | §6.1 (nota de correção paralela) |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Por que está parada

Esta task **é edição pura de um controller existente** — `src/common/mb-controllers/condo/condo.controller.ts`. Isso conflita frontalmente com a regra desta execução: *não alterar services, controller ou providers existentes*.

Não há como cumpri-la sem violar a regra: o defeito **é** o arquivo existente. Não se enquadra na Exceção A (que só permite acréscimo em array de módulo/constante).

**Fica parada até autorização explícita.** Não está no caminho crítico da importação — nenhuma task da pipeline depende dela.

---

## O defeito

`condo.controller.ts` registra **dois** handlers com `cmd: ews027_condoUpdate`:
- `handleEdit` — linha 143
- `importCondo` — linha 173

No registro do Nest, **o segundo sobrescreve o primeiro**. Ou seja, `handleEdit` está inalcançável hoje.

---

## Se autorizada

```bash
SVC=/home/devel/core/ews027.legacy-condo-mngr.modulocker.com.br
WT=/home/devel/core/wt-ews027-fix-pattern
BR=fix/duplicated-condo-update-pattern

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

**Antes de mudar qualquer linha, responda com evidência:**

1. Qual dos dois handlers os chamadores esperam de fato? Levante os produtores do pattern `ews027_condoUpdate` em **todo o mesh** (`grep -rn ews027_condoUpdate` nos serviços de `/home/devel/core/` e nos `ec016.message.bus`).
2. O handler perdedor tem chamador próprio? Se tiver, ele precisa de um pattern novo — e isso é mudança de contrato, exige o `ec016.message.bus`.
3. Renomear pattern é **breaking change** para quem publica. Confirme o impacto antes.

Sem essas três respostas a correção é chute. **Não altere nada antes.**

---

## Testes de integração

Reuse o harness MSSQL do T1 (protocolo §5.3).

- [ ] o handler que **deve** responder ao `ews027_condoUpdate` responde, com o payload real
- [ ] o handler que perdeu o pattern continua alcançável pelo seu pattern novo (se houver), ou está comprovadamente sem chamador
- [ ] nenhum comportamento existente regrediu — teste os dois caminhos ponta a ponta

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] **autorização explícita do usuário registrada** antes do primeiro commit
- [ ] os 3 levantamentos acima respondidos com evidência, no PR
- [ ] impacto de contrato avaliado e comunicado
- [ ] testes de integração cobrindo os dois handlers
- [ ] revisão `fable` limpa · PR para `devel`
