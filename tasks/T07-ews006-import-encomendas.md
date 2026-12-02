# T7 — ews006: importar histórico de encomendas

| | |
|---|---|
| **Serviço** | `ews006.transaction.modulocker.com.br` |
| **Modelo** | `opus` — derivar steps de `MLLOGTRANSACAO` sem tocar a FSM exige entender a máquina de estados existente; um `emit` acidental dispara notificação e QR code para encomenda de 2 anos atrás |
| **Revisor** | `fable` |
| **Onda** | W1 |
| **Depende de** | T0 |
| **Bloqueia** | T6 (consumidor) |
| **Proposta** | §1.5, §5.6 (inteira — resposta ao D3), §5.6.4 (de-para), §5.6.5 (montagem), §5.6.6 (dado de QA), §5.6.7 (6 status em aberto), R7 |

Leia antes: `PROTOCOLO-EXECUCAO.md` **e** o `CLAUDE.md` do ews006 **e** o `README.md` § "PREMISSAS DE ARQUITETURA" do ews006 — este serviço tem regras próprias que têm precedência, e o CLAUDE.md obriga a reler o README antes de qualquer commit ou push. Leia os arquivos; não confie em paráfrase.

---

## Worktree

```bash
SVC=/home/devel/core/ews006.transaction.modulocker.com.br
WT=/home/devel/core/wt-ews006-import-delivery
BR=feat/import-legado-delivery-ews006

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Portão aberto — os 6 status da §5.6.7

6 dos 17 status de `MLSTTRANSACAO` ainda não têm step definido. **Isto não bloqueia a task.** O default documentado é: **nenhum step emitido + issue `DeliveryStatusUnmapped`**, com `IDSTTRANSACAO` e `IDLOGTRANSACAO` preservados para o operador. Fechá-los depois é ajuste de **uma linha** na tabela de de-para — escreva o de-para como dado, não como `switch` espalhado.

---

## R7 — a regra que define a task

`DeliveryService.addStep` emite `delivery.step.created` (`delivery.service.ts:189`), que alimenta o step-catcher e a FSM. `DeliveryFactoryService.create` gera QR codes e credenciais no ews007 (`delivery-factory.service.ts:55`) e força `fsmState = DELIVERY_FINISHED`.

**Nenhum dos dois serve para importar histórico.** `DeliveryService`, `DeliveryFactoryService` e a FSM **não são alterados**.

O import grava **em uma transação**, direto pelo repositório:
- `DeliveryEntity` — com `id` explícito (`UUIDTRANSACAO`), `code` **omitido** (é trigger)
- `DeliveryResidentEntity`
- `DeliveryStepEntity[]` — `order` **denso 1..n**
- **sem nenhum `eventEmitter.emit`**

---

## Arquivos novos

```
src/application/services/delivery/import/delivery-import.service.ts
src/application/services/delivery/import/delivery-step-derivation.ts   # de-para §5.6.4 + montagem §5.6.5
src/application/mb-controllers/delivery-import/bus-delivery-import.controller.ts
```

## Arquivos alterados — **Exceção A** (protocolo §2)

- módulo de mb-controllers do ews006 — **+1 import** do módulo novo

---

## Derivação dos steps (§5.6 — resposta ao D3)

A trilha existe: **`MLLOGTRANSACAO`**, com `IDSTTRANSACAO` referenciando o catálogo `MLSTTRANSACAO` (17 status, já espelhados em `TransactionStatusLegacy`).

- **um log = um step**, ordenado por `IDLOGTRANSACAO`
- `step.at = DHLOGTRANSACAO`
- `OBS`, `IDSTTRANSACAO` e `IDLOGTRANSACAO` preservados em `DeliveryStepEntity.args` (R9)
- o step `CREATED` é **sintetizado** de `MLTRANSACAO.DHTRANSACAO` — não existe status de "criada" no catálogo (§5.6.2)
- status sem step no de-para ⇒ nenhum step, `order` **segue denso** (sem buraco), issue `DeliveryStatusUnmapped`

Estado final: `MLTRANSACAO.STTRANSACAO` alimenta **só** `delivery.transactionState` e `delivery.fsmState`. O `FsmToLegacyMapper` (`translate-status-types.ts`) é `Fsm → Legacy` e **não é injetora** — não o use invertido (§5.6.4).

**A trilha legada não é monotônica.** Existe em QA a transação `218881` com sequência `8 → 0 → 5`. O importador **preserva a ordem de `IDLOGTRANSACAO`** e não tenta "consertar" a sequência.

**Dado de QA (§5.6.6):** só os status `{0,4,5,8}` aparecem, e 9.321 das 9.324 transações têm um único log. O teste **não** pode depender disso — use dado sintético cobrindo os 17.

---

## Testes de integração — Testcontainers (protocolo §5.1)

Convenção do ews006: `src/test/integration/*.integration.spec.ts` + harness em `src/test/fixtures/ews006-test-harness.ts` (Postgres + Redis, já em `devDependencies`). **Reuse o harness**, não crie outro.

Asserções (§7.1/T12 — T7):

- [ ] `MLLOGTRANSACAO` **sintético cobrindo os 17 status** de `MLSTTRANSACAO`
- [ ] **um step por log**, na ordem de `IDLOGTRANSACAO`
- [ ] `order` **denso 1..n, sem buraco**, mesmo quando há status não mapeado no meio
- [ ] `OBS`, `IDSTTRANSACAO` e `IDLOGTRANSACAO` preservados em `args` (R9)
- [ ] ao menos uma trilha **não-monotônica** — replicar o `8 → 0 → 5` da transação 218881 — e asserte que a ordem foi preservada
- [ ] step `CREATED` sintetizado de `MLTRANSACAO.DHTRANSACAO`, na posição 1
- [ ] status sem de-para ⇒ nenhum step + `DeliveryStatusUnmapped` com os ids preservados
- [ ] **nenhum evento FSM emitido** — a asserção central da task. Espione o `eventEmitter` e falhe se `delivery.step.created` (ou qualquer outro) disparar
- [ ] **nenhum QR code / credencial gerada no ews007** — o cliente de bus do ews007 não é chamado
- [ ] `code` foi preenchido **pelo trigger**, não pelo código
- [ ] **idempotência (R3)** — importar a mesma `UUIDTRANSACAO` duas vezes ⇒ mesma delivery, steps não duplicados
- [ ] `DeliveryService`, `DeliveryFactoryService` e os arquivos da FSM **não aparecem no diff**

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] de-para dos 17 status implementado **como dado** (tabela), não como `switch`
- [ ] os 6 status da §5.6.7 no default "sem step + `DeliveryStatusUnmapped`"
- [ ] gravação em transação única, por repositório, sem `emit`
- [ ] `DeliveryService` / `DeliveryFactoryService` / FSM intactos
- [ ] `CLAUDE.md` e `README.md` § "PREMISSAS DE ARQUITETURA" do ews006 relidos antes do commit, e as 5 regras de ouro conferidas contra o diff
- [ ] todas as asserções acima verdes
- [ ] revisão `fable` limpa · PR para `devel`
