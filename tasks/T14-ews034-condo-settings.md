# T14 — ews034: configurações do condomínio

| | |
|---|---|
| **Serviço** | `ews034.condo.modulocker.com.br` |
| **Modelo** | `sonnet` — as 15 colunas estão declaradas na §2.7c; o trabalho é migration + serviço novo, com molde existente |
| **Revisor** | `fable` |
| **Onda** | W2 |
| **Depende de** | T2 |
| **Bloqueia** | T6, T11 |
| **Proposta** | §2.2, §2.4 (destino B), §2.5, §2.7c, §7.1/T14, §8 (risco de `SyncCondoGroupService`) |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Worktree

```bash
SVC=/home/devel/core/ews034.condo.modulocker.com.br
WT=/home/devel/core/wt-ews034-condo-settings
BR=feat/condo-settings-ews034

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Objetivo

Dar ao condomínio as configurações de **operação geral** — o destino **(B)** do roteamento da §2.4: regra que o morador/síndico percebe e que vale para o condomínio inteiro, independentemente de qual armário.

Sem tabela auxiliar: configuração de condomínio é atributo de condomínio, é sempre 1:1, e o front já carrega o condomínio inteiro nas telas de edição.

---

## Arquivos novos

```
migration/migrations/<AAAAMMDD do dia>/<timestamp>-condo-settings-columns.ts
src/application/services/condo-settings/condo-settings.service.ts
src/application/controllers/condo-settings/condo-settings.controller.ts
src/application/dto/condo-settings/update-condo-settings.dto.ts
```

## Arquivos alterados — **Exceção B** (protocolo §2)

- `src/application/models/condo/condo.entity.ts` — **+15 `@Column`**
- `src/application/models/condo/condo.interface.ts` — **+15 campos**

São **entidades**, não services/controllers/providers. Acrescentar coluna é o único modo de mapear um `ADD COLUMN` no TypeORM. **Não pare nessa dúvida** — está autorizado, com disciplina append-only: nenhuma coluna existente é alterada, renomeada ou removida.

**`CondoService` e `condo.controller.ts` não são alterados.** O serviço novo escreve pelo repositório, e o controller novo monta sob o endpoint do condomínio sem tocar no existente:

```ts
@Controller(`${EndpointName.Condo}/:condoId/settings`)   // condo-management/:condoId/settings
```

---

## Colunas (§2.7c)

```ts
@Column({ type: 'boolean', default: false }) autoApproveResident: boolean;        // APROVACAOAUTOMATICA
@Column({ type: 'integer', default: 1440 })  residentInviteValidityMin: number;   // VALIDITY ADD USER TOKEN
@Column({ type: 'integer', default: 30 })    pickupDeadlineMinutes: number;       // TIMETOPICK
@Column({ type: 'boolean', default: true })  enablePickupByPassword: boolean;     // ENABLEPICKUPBYPWD
@Column({ type: 'integer', default: 6 })     passwordLength: number;              // PASSWORDLENGTH
@Column({ type: 'boolean', default: false }) passwordAlphanumeric: boolean;       // PASSWORDTYPEALPHA
@Column({ type: 'integer', default: 1 })     passwordRetries: number;             // PASSWORDRETRIES
@Column({ type: 'integer', default: 6 })     totpDigits: number;                  // TOTPPINDIGITS
@Column({ type: 'integer', default: 300 })   totpValiditySeconds: number;         // TOTPVALIDITYSECONDS
@Column({ type: 'boolean', default: true })  showQrCode: boolean;                 // VIEW QRCODE
@Column({ type: 'boolean', default: false }) blockWhatsapp: boolean;              // BLOCK WHATSAPP
@Column({ type: 'boolean', default: false }) blockRenewTransaction: boolean;      // BLOCK RENEW TRANSACTION
@Column({ type: 'boolean', default: true })  useNewApp: boolean;                  // NEW APP
@Column({ type: 'boolean', default: false }) checkNewUserApp: boolean;            // CHECK NEW USER APP
@Column({ type: 'jsonb', nullable: true })   legacySettings: Record<string, any>; // chaves (B) sem campo tipado — R9
```

`validityMinutes`, `deliveryPsw` e `useDeliveryPsw` **permanecem como estão**.

---

## Migration (protocolo §4)

- diretório: `migration/migrations/AAAAMMDD/` — **8 dígitos** no ews034
- `ALTER TABLE tbl_002_condo ADD COLUMN IF NOT EXISTS … DEFAULT …` — **sem backfill, sem downtime**
- toda coluna com `DEFAULT` e **sem `NOT NULL` retroativo** — condomínios existentes seguem funcionando com o default
- **`setOwner(queryRunner, 'ews034', ['tbl_002_condo'])`** no `up` e no `down`
- molde: `migration/migrations/20260721/1785500000000-add-legacy-synched-to-resident-identifier.ts`

---

## O ponto crítico da task — `{ listeners: false }`

`SyncCondoGroupService` tem `entityBinding` em `CondoModel` com `events: ['onCreate','onUpdate']` habilitado (`sync-condo-group.service.ts:9-15`), e o `SyncableEntitySubscriber.afterUpdate` cria o syncable a partir de `event.entity`.

Ou seja: **todo save no condomínio enfileira sincronização de grupo para o ews008** → que chama `MlGroupService.save` → que enfileira `SettingsSyncService` para **cada device do grupo** (`ml-group.service.ts:65-67`).

Sem mitigação, **um `PATCH` de configuração empurraria settings para todos os armários do condomínio**, sem necessidade.

```ts
// escrita que NÃO deve propagar para o ews008
await this.condoRepo.save(condo, { listeners: false });

// ou, para atualização parcial:
await this.condoRepo.createQueryBuilder()
    .update(CondoModel).set(patch).where('id = :id', { id })
    .callListeners(false)
    .execute();
```

**Mas `validityMinutes` é exceção.** `SyncCondoGroupService:35` lê `condo.validityMinutes`, e alterá-la **deve** continuar propagando ⇒ save **normal, com listeners**.

O `CondoApplier` do T6 (criação do condomínio) também salva **com** listeners — é ele que dispara a criação do `MlGroup` (R5).

---

## Rotas

| Método | Rota | Ação |
|---|---|---|
| `GET` | `/condo-management/:condoId/settings` | lê as colunas de configuração |
| `PATCH` | `/condo-management/:condoId/settings` | atualiza com `{ listeners: false }` |

Serialização: jamais externalizar `idx` e `updatedAt`; enums pela **key** (string).

---

## Testes de integração — Testcontainers (protocolo §5.1)

Harness do ews034 (`test/integration-test-setup.ts` + `test/jest-e2e.json`), com `supertest`.

Asserções (§7.1/T12 — T14):

- [ ] **`PATCH` de configuração NÃO cria syncable `SyncCondoGroupService`** — asserte na `tbl_900` que a contagem de syncables de grupo é idêntica antes e depois. **É a asserção central da task**
- [ ] **`PATCH` de `validityMinutes` CRIA** o syncable de grupo — a exceção, testada explicitamente
- [ ] a migration adiciona as 15 colunas e `up → down → up` fica limpo
- [ ] condomínios **pré-existentes** continuam válidos após a migration, com os defaults aplicados e sem violar `NOT NULL`
- [ ] `GET` devolve as 15 configurações, sem vazar `idx`/`updatedAt`
- [ ] `PATCH` parcial altera **só** os campos enviados
- [ ] `legacySettings` (jsonb) faz round-trip com chaves arbitrárias (R9)
- [ ] owner de `tbl_002_condo` continua `ews034` após o `up`
- [ ] `CondoService` e `condo.controller.ts` **não aparecem no diff**

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] 15 colunas + migration com `DEFAULT`, sem backfill
- [ ] serviço e controller **novos**; `CondoService`/`condo.controller.ts` intactos
- [ ] `{ listeners: false }` na escrita de configuração; save normal em `validityMinutes`
- [ ] `setOwner(qr, 'ews034', …)` no `up` e no `down`
- [ ] as duas asserções de syncable (não-cria / cria) verdes
- [ ] revisão `fable` limpa · PR para `devel`
