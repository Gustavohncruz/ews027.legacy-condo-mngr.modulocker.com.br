# T6 — ews034: fase de aplicação (appliers + syncable)

| | |
|---|---|
| **Serviço** | `ews034.condo.modulocker.com.br` |
| **Modelo** | `opus` — é onde o dado legado é materializado de verdade; um write-back acidental destrói o vínculo de todos os moradores do condomínio (R4) |
| **Revisor** | `fable` |
| **Onda** | W4 — **fecha a pipeline** |
| **Depende de** | T3, T4, T5, T13, T14, T17 (todas mergeadas em `devel`) |
| **Proposta** | §3 (R3, R4, R5, R6), §5.7.4 (`legacyId`), §7.1/T6, §8 (riscos) |

Leia antes: `PROTOCOLO-EXECUCAO.md`.

---

## Worktree

```bash
SVC=/home/devel/core/ews034.condo.modulocker.com.br
WT=/home/devel/core/wt-ews034-import-apply
BR=feat/import-legado-apply-ews034

cd "$SVC" && git fetch origin --prune
git worktree add -b "$BR" "$WT" origin/devel
cd "$WT" && git submodule sync --recursive && git submodule update --init --recursive && yarn install
```

---

## Arquivos novos

```
src/application/services/legacy-import/appliers/{condo,condo-setting,complement-kind,unit-kind,unit-kind-value,unit,modulocker,local-setting,resident,delivery}.applier.ts
src/application/sync-services/legacy-import/legacy-import-apply.service.ts        # @SyncableProvider('LegacyImportApply')
src/application/sync-services/legacy-import/legacy-import-deliveries.service.ts   # @SyncableProvider('LegacyImportDeliveries')
```

**Nenhum service existente é alterado.** Padrão **Command/Handler**: `ISectionApplier.apply(pipeline, items): Promise<ISyncableItemResult[]>` — cada applier devolve resultado por item, alimentando a jornada da `tbl_902`.

---

## R6 — ordem fixa, dependência dura

```
condo → configurações do condo (colunas de tbl_002_condo, ews034)
      → complement_kinds → unit_kinds → unit_kind_values → units
      → MlGroup (automático, R5) → devices/ews008 → modulocker/ews034
      → local_settings + modulocker_info settings (ews033)
      → residents (conta → condoResident → unitCondoResident → identifier)
      → marcação "apenas aplicativo" no Delphi (MLMCM.MANAGEMENTNODEJS = 1 — T8)
      → deliveries/ews006 (histórico)
```

Falha em qualquer etapa ⇒ `phase = Error`; as etapas concluídas **permanecem** (R3 garante retomada pelo `retry`).

*Por que local-settings vem depois dos devices:* `modulocker_info` é chaveado por `serialNumber`, e `logicalUnits[].moduleCode` referencia `DeviceModuleModel.code`, que só existe depois do ews008.

Ao final: chama `bus-legacy-import-set-app-only` (T8) e **só então** enfileira `LegacyImportDeliveries`.

---

## R4 — o risco número 1 da proposta inteira

> `UnitKindService.create()` (`unit-kind.service.ts:75`) dispara `SyncDelphiCreatecondoService` → `CondoLegacyService.insertCondoInfo` → como o `MLINSTALL` **já existe**, cai em `updateCondo` (`condo-legacy.service.ts:47`) → que faz `DELETE FROM MLOWNER_MLTIPOCOMPLEMENTO` e recria **sem preservar `UUIDTIPOCOMPLEMENTO`** (compare `:174`, que preserva, com `:370-376`, que não).
>
> **Resultado se isso rodar: os `kindId` de todos os moradores legados do condomínio ficam órfãos.**

Por isso a tabela abaixo é obrigatória, não sugestão:

| Applier | Como grava | Por quê |
|---|---|---|
| `CondoApplier` | `condoRepository.save()` com `id = UUIDINSTALL`, `version = Legacy` | `CondoService.create` força `version = New` (`condominios.service.ts:57`). **Salva COM listeners** — é ele que dispara a criação do `MlGroup` (R5) |
| `CondoSettingApplier` | `condoRepository.save(condo, { listeners: false })` | grava configuração sem re-enfileirar `SyncCondoGroupService`, que o `CondoApplier` já disparou (§2.7c / R5) |
| `UnitKindApplier` | `unitKindRepo.save()` com `id = UUIDTIPOCOMPLEMENTO`, `index = ORDEM - 1` | `UnitKindService.create` regenera ids e dispara o write-back destrutivo acima |
| `UnitKindValueApplier` | `kindValueRepo.save()` respeitando `parent` | `UnitKindValueService.create` (`unit-kind-values.service.ts:95`) apaga tudo e dispara write-back |
| `ResidentApplier` | **reusa `ResidentService.createFromBus()`** + `identifierRepo.update` do `legacyId` | é literalmente o fluxo "como é hoje": conta → vínculo → unidade → destinatário, e enfileira só o sync para device. O `legacyId` é gravado **depois**, por repositório — `createFromBus` não o conhece e **`ResidentService` não é alterado** (§5.7.4) |
| `ModulockerApplier` | bus `bus-device-import-legacy` (T5) | fronteira de serviço |
| `LocalSettingApplier` | bus `bus-local-settings-import-legacy` (T13) | fronteira de serviço |
| `DeliveryApplier` | bus `bus-delivery-import-legacy` (T7) | fronteira de serviço |

### R5 — write-back que **deve** acontecer
- salvar o condomínio **com** listeners cria o `MlGroup` no ews008 automaticamente — pré-requisito do device, vem de graça
- `trigger_device_sync` no ews008 ⇒ usuário no broker MQTT + secrets
- `createFromBus` enfileira `SyncResidentsModulockerService` via `markSyncDevice` (`resident.service.ts:233`) ⇒ moradores chegam ao device. Desejado.

### R3 — idempotência por chave natural
`UUIDINSTALL`, `SNMCM`, `UUIDTIPOCOMPLEMENTO`, **`IDUSUARIO`** (via `resident_alias.legacyId` — §5.7), `UUIDTRANSACAO`, `UUIDUNIDADELOGICA`.
Cada applier faz *find-by-natural-key → update | insert*.
**A chave do morador é `IDUSUARIO`, não `UUIDUSUARIO`** — este último não é único no legado (618 usuários / 616 UUIDs em QA, §5.7.3).

---

## Testes de integração — Testcontainers (protocolo §5.1)

Harness do ews034. ews008/ews033/ews006 entram por stub do cliente de bus; o que se asserta localmente é o grafo do ews034 e o conteúdo dos payloads enviados.

Asserções (§7.1/T12 — T6):

- [ ] **pipeline ponta a ponta** — de `Applying` a `Applied`, com condomínio, kinds, values, units, modulockers, residents materializados
- [ ] **reaplicar duas vezes ⇒ mesmos ids, zero duplicata** (R3) — asserte `COUNT(*)` idêntico e ids estáveis em `tbl_002`, `tbl_008`, `tbl_009`, `tbl_010`, `tbl_011`, `tbl_014`, `tbl_015`
- [ ] **nenhum syncable `*Delphi*` criado durante o apply** (R4) — a asserção mais importante da task: varra a `tbl_900` e falhe se aparecer `SyncDelphiCreatecondo`, `SyncUnitsDelphi`, `SyncResidentDelphi` ou `SyncDelphiCreateDevice`
- [ ] `unit_kind.id === UUIDTIPOCOMPLEMENTO` e `index === ORDEM - 1` após o apply
- [ ] `condo.version === Legacy` e `condo.id === UUIDINSTALL`
- [ ] `CondoSettingApplier` **não** cria syncable de grupo; o `CondoApplier` **cria** (R5)
- [ ] **as 151 chaves de configuração chegam ao destino** — nenhuma perdida entre análise e aplicação (R9)
- [ ] **todo `MLUSUARIO` importado tem `legacyId` preenchido**, e reaplicar reconcilia **por `legacyId`**, não por `UUIDUSUARIO` (§5.7)
- [ ] dois `MLUSUARIO` com o mesmo `UUIDUSUARIO` ⇒ **dois** destinatários distintos, com `legacyId` diferentes — não fundidos
- [ ] **ordem da R6 respeitada** — instrumente a sequência de appliers e asserte a ordem exata; em especial, `local_settings` **depois** dos devices
- [ ] falha simulada no meio (ex.: `ModulockerApplier` estoura) ⇒ `phase = Error`, etapas anteriores **permanecem**, e o `retry` retoma sem duplicar
- [ ] `bus-legacy-import-set-app-only` é chamado **antes** de enfileirar `LegacyImportDeliveries`, e **depois** de todos os appliers

---

## Definition of Done

Além do DoD comum (protocolo §8):

- [ ] 10 appliers + 2 syncable providers
- [ ] ordem da R6 implementada e testada
- [ ] tabela de "como grava" respeitada applier a applier
- [ ] `CondoService`, `UnitKindService`, `UnitKindValueService`, `ResidentService` **intactos** — confirme no diff
- [ ] `legacyId` gravado por repositório, fora do `createFromBus`
- [ ] zero syncable `*Delphi*` durante o apply — testado
- [ ] todas as asserções acima verdes
- [ ] revisão `fable` limpa · PR para `devel`
