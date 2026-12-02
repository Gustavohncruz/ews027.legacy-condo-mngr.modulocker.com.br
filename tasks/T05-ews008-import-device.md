# T5 — ews008: importar device com serial legado

| | |
|---|---|
| **Serviço** | `ews008.devices.modulocker.com.br` |
| **Modelo** | `opus` — derivação de template por geometria (§1.6) é a decisão de modelagem que substituiu o de-para SKU↔code inviável; errar aqui corrompe o layout físico de armários reais |
| **Revisor** | `fable` |
| **Onda** | W1 |
| **Depende de** | T0 |
| **Bloqueia** | T6 |
| **Proposta** | §1.2, §1.6 (inteira — é a resposta ao D2), §1.6.5 (derivação), §1.6.6 (flags de box por `IDPARAMETRO`), §1.6.7 (fingerprint), §1.6.8 (aceites A1/A2/A3), §7.1/T5 |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Worktree

```bash
SVC=/home/devel/core/ews008.devices.modulocker.com.br
WT=/home/devel/core/wt-ews008-import-device
BR=feat/import-legado-device-ews008

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Objetivo

Receber um MCM legado pelo bus e materializá-lo como `DeviceModel` **preservando o serial number legado**, com o template **derivado da geometria** — não de um catálogo.

**`MlDeviceService` não é alterado** (R4 / regra do usuário). Todo o caminho novo vive em serviço próprio.

---

## Dois achados que sustentam a task

1. **Inserir device com `serialNumber` já preenchido é suportado pelo schema.** O trigger `trigger_01_generate_serial_number` só dispara `WHEN (NEW."serialNumber" IS NULL)` (`migration/migrations/20251127/trigger-modulocker-serialnumber.sql:64`). **Nenhuma alteração de schema é necessária** para preservar o serial legado.
2. **Broker MQTT e secrets vêm de graça.** O trigger `trigger_device_sync` (`trigger-device-synchable.sql`) enfileira `DeviceRabbitUserSynchService` e `DeviceSecretsSynchService` em **todo** `INSERT` na tabela de devices. Não escreva código para isso (R5).

---

## Arquivos novos

```
src/application/services/legacy-import/legacy-device-import.service.ts
src/application/services/legacy-import/legacy-device-import.module.ts
src/application/services/legacy-import/legacy-template.derivation.ts      # geometria — §1.6.5
src/application/mb-controllers/legacy-import/bus-legacy-device-import.controller.ts
src/application/models/legacy-template-registry/legacy-template-registry.entity.ts
migration/migrations/<AAAAMMDD do dia>/<timestamp>-legacy-template-registry.ts
```

## Arquivos alterados — **Exceção A** (protocolo §2)

- provider de database do ews008 — **+1 entidade** (`LegacyTemplateRegistry`)
- módulo de mb-controllers — **+1 import** do módulo novo

---

## Migration (protocolo §4)

- diretório: `migration/migrations/AAAAMMDD/` — **8 dígitos** no ews008
- **`setOwner(queryRunner, 'ews005', [tabela])`** ⚠️ — o ews008 **compartilha o banco do ews005**; **não existe database `ews008`** (§1.6, nota de fontes). Migrations existentes do repositório usam `'ews005'`. Confirme no diretório `migration/migrations/` antes de escrever
- `up` e `down` simétricos

Tabela: registro de idempotência de template derivado, chaveado pelo **fingerprint da geometria** (§1.6.7) → `templateId`. É o que faz dois MCMs de mesma geometria compartilharem template.

---

## Implementação

```ts
async importLegacyDevice(dto: LegacyDeviceImportInterface): Promise<DeviceModel> {
    // 1) idempotência: findBySerialNumber -> se existe, só reconcilia description/mlGroup
    // 2) resolve MlGroup por ownerId = dto.condoId (criado pelo SyncCondoGroupService — R5)
    // 3) DERIVA o template da geometria de dto.modules[].boxes[] e faz find-or-create
    //    por fingerprint no legacy-template-registry (§1.6.5 / §1.6.7)
    // 4) device.id = dto.uuidMcm  ·  device.serialNumber = dto.serialNumber
    //    -> o trigger de serial NÃO dispara porque serialNumber != NULL
    // 5) device.synchedOnDelphi = true      <-- impede write-back (R4)
    // 6) createFromTemplate + generateDeviceSettings (métodos já existentes — REUSAR)
    // 6b) config dos boxes: grava isHandicap / isExclusiveForHandicap / isThermal em
    //     DeviceModuleBoxModel a partir de MLBOX.IDPARAMETRO (§1.6.6).
    //     Por repositório, na mesma transação — NÃO altera DeviceModulesService
    // 7) module.description = DSUNIDADE da unidade lógica correspondente (§2.5)
    // 8) NÃO enfileira SyncDelphiCreateDeviceService.
    //    Enfileira APENAS SyncCondoModulocker (materializa tbl_006_modulocker no ews034)
    // 9) broker MQTT + secrets: automáticos via trigger_device_sync (R5) — sem código
}
```

Pattern do bus: `bus-device-import-legacy` (§6.3). Payload **sem `templateCode`** — o `modules[].boxes[]` carrega a geometria e o ews008 deriva.

### §1.6.6 — flags de box a partir de `IDPARAMETRO`

A tabela-verdade é lida do **banco** (`MLBOX.IDPARAMETRO` → `MLPARAMETRODETAIL`), não da função `determinarIdParametro` — que tem bug conhecido (T16, fora de escopo). `IDPARAMETRO` fora de `{1,2,7,8,9,10}` ⇒ flags `false` + `BoxParametroUnknown` (Warning, emitido pelo T3).

`useTamperMonitor` **não tem fonte por box no legado** ⇒ entra `false`. Não invente dado (`BoxTamperUnknown`, Warning).

### R4 — o que **não** pode acontecer
`SyncDelphiCreateDeviceService` **não** é enfileirado. `device.synchedOnDelphi = true` é o que garante isso.

---

## Testes de integração — Testcontainers (protocolo §5.1)

Harness do ews008 (`@testcontainers/postgresql` + `@testcontainers/redis`, já em `devDependencies`). Migrations reais.

Asserções (§7.1/T12 — T5, incluindo os 3 aceites da §1.6.8):

- [ ] device criado com **serial fixo** ⇒ o `serialNumber` gravado é o do payload; o trigger **não** sobrescreveu
- [ ] **A1** — as tags derivadas batem com `MLBOX.TAG`, **por módulo**, nos armários do cenário (o aceite da §1.6.8 é 269/269 nos 8 armários legados de QA)
- [ ] **A2** — flags de box vindas de `IDPARAMETRO`, com dado sintético cobrindo os ids **2, 7, 8, 9 e 10**; `IDPARAMETRO` desconhecido ⇒ todas as flags `false`
- [ ] **A3** — dois MCMs de **mesma geometria** compartilham o mesmo `templateIdx`, com configurações de box **independentes** entre si
- [ ] exatamente **2 syncables** enfileirados: `SyncCondoModulocker` (explícito) e os do `trigger_device_sync` (`DeviceRabbitUserSynchService`, `DeviceSecretsSynchService`)
- [ ] **nenhum** `SyncDelphiCreateDeviceService` na `tbl_900` (R4)
- [ ] `synchedOnDelphi === true` no device criado
- [ ] **idempotência (R3)** — importar o mesmo MCM duas vezes ⇒ mesmo `device.id`, mesmo `templateIdx`, zero duplicata, e a segunda passagem só reconcilia `description`/`mlGroup`
- [ ] módulo sem boxes, ou `IDTAMANHOBOX` fora do catálogo de 6 tamanhos ⇒ erro claro (é `ModulockerLayoutUnderivable`, Blocker no T3 — aqui asserte que o serviço rejeita em vez de gravar layout quebrado)
- [ ] `module.description` recebe o `DSUNIDADE` da unidade lógica correspondente
- [ ] `MlDeviceService` e `DeviceModulesService` **não** aparecem no diff

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] derivação de template por geometria + fingerprint funcionando e idempotente
- [ ] serial legado preservado, sem alterar o trigger nem o schema de devices
- [ ] `MlDeviceService` e `DeviceModulesService` intactos
- [ ] migration com `setOwner(qr, 'ews005', …)` — role confirmada no repositório
- [ ] os 3 aceites A1/A2/A3 da §1.6.8 verdes
- [ ] nenhum syncable de write-back para o Delphi
- [ ] revisão `fable` limpa · PR para `devel`
