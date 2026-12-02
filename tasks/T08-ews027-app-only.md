# T8 — ews027: marcar "apenas aplicativo" (`MLMCM.MANAGEMENTNODEJS`)

| | |
|---|---|
| **Serviço** | `ews027.legacy-condo-mngr.modulocker.com.br` |
| **Modelo** | `sonnet` — o `UPDATE` é de uma linha; a complexidade está em auditoria e reversibilidade, ambas especificadas |
| **Revisor** | `fable` |
| **Onda** | W2 (**depois do T1 mergeado** — ver nota) |
| **Depende de** | T0, **T1 mergeada em `devel`** |
| **Bloqueia** | T6 (consumidor) |
| **Proposta** | §7.1/T8 (resposta ao D1), §6.1, R4 |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

> **Dependência corrigida.** A §7.1 da proposta lista `Depende de: T0`. Na prática o handler `bus-legacy-import-set-app-only` mora no **controller criado pelo T1** (`src/common/mb-controllers/legacy-import/legacy-import.controller.ts`). Em paralelo, as duas branches criariam o mesmo arquivo — conflito garantido.
>
> **Só comece com o T1 mergeado em `devel`.** Aí o arquivo já existe, o T8 parte de `origin/devel` na sua própria worktree como toda task, e acrescentar um `@MessagePattern` a ele é o caso ordinário. Também é o que dá acesso ao harness MSSQL que o T1 bootstrapa.

---

## Worktree

```bash
SVC=/home/devel/core/ews027.legacy-condo-mngr.modulocker.com.br
WT=/home/devel/core/wt-ews027-app-only
BR=feat/import-legado-app-only-ews027

cd "$SVC" && git fetch origin --prune
# confirme que o T1 já está em devel antes de seguir:
git log origin/devel --oneline -- src/common/mb-controllers/legacy-import/ | head

git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Objetivo

Marcar, no Delphi, que os Modulockers daquele `MLINSTALL` passaram a ser mantidos pela plataforma nova.

**É a única escrita da importação no legado.** Todo o resto é read-only (R2/R4). Por isso roda **por último**, depois de todos os appliers e **antes** das encomendas (R6).

---

## Quatro fatos que a leitura do banco/código estabeleceu

1. **Não é coluna nova.** `MANAGEMENTNODEJS` já existe em `MLMCM` (`Modulocker.entity.ts:113-115`, `int`), e o ews027 **já grava `1`** em todo create/update de MCM vindo do node: `modulocker.service.ts:316` (create) e `:542` (update), ambos `dto?.managementnodejs ?? 1`. **A T8 não altera esses caminhos** — só acrescenta o `UPDATE` dirigido por `MLINSTALL`.
2. **`= 1` indica que o Modulocker é mantido pela plataforma nova.** É o que o Delphi lê para saber que o armário não é mais dele. `MLMCM.ISUPGRADED` fica **descartada** (segue sem uso em todo o mesh).
3. **Reversibilidade.** O `resolution` guarda o valor anterior **por MCM**; desfazer é um `UPDATE` simétrico. O pattern aceita `enabled: false` para rollback manual de pipeline aplicada (§9).
4. **Em QA a marcação costuma ser no-op.** Dos 9 MCMs de QA, **8 já estão com `MANAGEMENTNODEJS = 1`** — a base foi criada pelo próprio node, que grava `1` por default. **Não tome isso como amostra de produção**, e force `0` antes de testar (ver asserções).

---

## Arquivos novos

```
src/common/services/legacy-import/legacy-app-only.service.ts
```

## Arquivo alterado

- `src/common/mb-controllers/legacy-import/legacy-import.controller.ts` — **+1 `@MessagePattern`** (`bus-legacy-import-set-app-only`).
  Este arquivo é **criado pelo T1**, não é pré-existente ao plano — acrescentar handler nele não conflita com a regra de não alterar controllers existentes. O T1 já o deixa preparado para receber este handler.

---

## Implementação

Uma **única transação** por `UUIDINSTALL`, aplicada a **todos** os `MLMCM` do `MLINSTALL`, com leitura **antes e depois** gravada no `resolution` da pipeline, para auditoria.

```sql
-- efeito da T8, por MLINSTALL
UPDATE MLMCM SET MANAGEMENTNODEJS = @enabled
 WHERE IDINSTALL = (SELECT IDINSTALL FROM MLINSTALL WHERE UUIDINSTALL = @uuidInstall)
```

Pattern: `bus-legacy-import-set-app-only` — `{ uuidInstall, enabled }` → `MessageBusResponse` (§6.1).

---

## Ponto residual a confirmar antes de fechar o PR

`MANAGEMENTNODEJS` **também existe em `MLUSUARIO`** (`MlUsuario.entity.ts:210-212`), e o ews027 grava `?? 1` ao criar/atualizar usuário (`user.service.ts:83` e `:318`). Em QA são 616 usuários com `1` e 2 com `NULL`.

Como a importação **não escreve moradores** no Delphi (R4), os `MLUSUARIO` legados mantêm o valor que já têm. **Se o Delphi também consultar essa coluna por usuário** para decidir de quem é a transação, a T8 precisa marcar os usuários do `MLINSTALL` junto com os MCMs — uma cláusula a mais no mesmo `UPDATE`.

**Confirme com o dono do produto antes de fechar o PR.** Não implemente por conta própria: marcar usuário sem necessidade é escrita a mais no legado, e a T8 é a única escrita autorizada.

---

## Testes de integração — Testcontainers MSSQL (protocolo §5.3)

**Reuse o harness MSSQL bootstrapado pelo T1.** Se o T1 ainda não estiver mergeado, a branch do T8 parte da dele.

Asserções (§7.1/T12 — T8):

- [ ] **forçar `MLMCM.MANAGEMENTNODEJS = 0` em todos os MCMs do install antes de rodar** — sem isso o teste passa sem exercitar nada (8 dos 9 MCMs de QA já estão em `1`)
- [ ] depois do `UPDATE`, **todos** os MCMs do install estão em `1`
- [ ] **nenhum MCM de outro `MLINSTALL` foi tocado** — semeie um segundo install e asserte que ele ficou intacto
- [ ] o `resolution` guardou o **valor anterior por MCM** (leitura antes/depois)
- [ ] `enabled: false` reverte todos para `0` — reversibilidade
- [ ] a operação é **transacional**: falha no meio ⇒ nenhum MCM alterado
- [ ] `modulocker.service.ts` e `user.service.ts` **não aparecem no diff**
- [ ] nenhuma outra tabela do Delphi foi escrita durante o teste

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] `UPDATE` dirigido por `MLINSTALL`, transacional, com auditoria antes/depois
- [ ] `enabled: false` implementado para rollback
- [ ] caminhos existentes de create/update de MCM intactos
- [ ] ponto residual (`MLUSUARIO.MANAGEMENTNODEJS`) **confirmado com o dono do produto** e a decisão registrada no PR
- [ ] todas as asserções acima verdes
- [ ] revisão `fable` limpa · PR para `devel`
