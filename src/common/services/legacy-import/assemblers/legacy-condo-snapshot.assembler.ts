import { Injectable } from "@nestjs/common";
import {
    LegacyBusinessModelInterface,
    LegacyLogicalUnitInterface,
} from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-business-model.interface";
import {
    LegacyBoxInterface,
    LegacyCondoSnapshotInterface,
    LegacyMcmSnapshotInterface,
    LegacyModuleInterface,
    LegacyResidentBondInterface,
    LegacyResidentInterface,
} from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-snapshot.interface";
import { LegacySnapshotSettingsInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-settings.interface";

/**
 * Anti-Corruption Layer do leitor da importação (PROPOSTA §4).
 *
 * As entidades do Delphi (`MlUsuario`, `MlMcm`, …) **nunca** cruzam a fronteira
 * do message bus: este assembler é o ponto único de tradução das linhas cruas
 * das consultas do `LegacyImportReaderService` para o
 * `LegacyCondoSnapshotInterface` do `ec010.types` (§6.4).
 *
 * Ele **não** interpreta nem corrige o legado — o snapshot é imutável e cru
 * (R1). Coerção de modelo de negócio (D6), pendências (§5.4) e de-para de
 * configuração (§2.5) são da fase de análise do ews034.
 */

/** Datas trafegam como string ISO — o snapshot é gravado em `jsonb` (§6.4). */
export function toIso(value: unknown): string {
    if (value === null || value === undefined) return null;
    const date = value instanceof Date ? value : new Date(value as string);
    return isNaN(date.getTime()) ? null : date.toISOString();
}

/** O driver mssql devolve `bigint` como string — normaliza sem inventar zero. */
export function toNumber(value: unknown): number {
    if (value === null || value === undefined) return null;
    const parsed = Number(value);
    return isNaN(parsed) ? null : parsed;
}

/** Preserva string vazia — `''` é dado de cadastro incompleto, não ausência (§1.4). */
export function toText(value: unknown): string {
    return value === null || value === undefined ? null : String(value);
}

/** `MLINSTALL` ⨝ `MLOWNER` ⨝ `MLENDERECO` ⨝ `MLCIDADE` ⨝ `MLUF` — passo 1 */
export interface RawCondoHeaderRow {
    idInstall: number;
    uuidInstall: string;
    idSite: string;
    description: string;
    cnpj: string;
    razaoSocial: string;
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cep: string;
    cidade: string;
    uf: string;
}

/** `MLOWNER_MLTIPOCOMPLEMENTO` ⨝ `MLTIPOCOMPLEMENTO` — passo 2 */
export interface RawUnitKindRow {
    uuidTipoComplemento: string;
    dsComplemento: string;
    ordem: number;
}

/** `MLMCM` ⨝ `MLMODULE` ⨝ `MLUNIDADELOGICA` ⨝ `MLBOX` ⨝ `MLTAMANHOBOX` ⨝ `MLTEMPLATEBOX` — passo 3 */
export interface RawModulockerRow {
    snMcm: string;
    uuidMcm: string;
    dsMcm: string;
    stMcm: number;
    cahtaValidityMin: number;
    aprovacaoAutomatica: number;
    flBlockCadeirante: number;
    enableOfflinePickup: number;
    isBrokerModulocker: number;
    tecnologiaComunicacao: number;
    versaoTablet: string;
    etiquetaMcm: string;
    dhAtivacao: Date;
    managementnodejs: number;
    isUpgraded: number;

    idModule: number;
    nrOrder: number;
    snModule: string;
    idTemplateBox: number;
    skuTemplateBox: string;
    dsTemplateBox: string;

    idBox: number;
    tag: number;
    numero: number;
    linha: number;
    coluna: number;
    tamanho: string;
    situacao: number;
    idParametro: number;
}

/** `MLMCM_COMPLEMENTOPADRAO` por `MLMCM.IDENDERECO` — passo 4 */
export interface RawUnitValueRow {
    snMcm: string;
    uuidTipoComplemento: string;
    vlComplemento: string;
    ordem: number;
}

/** `MLGRUPOUSUARIO_MLUSUARIO` ⨝ … ⨝ `MLCOMPLEMENTO` — passo 5 */
export interface RawResidentRow {
    idUsuario: number;
    uuidUsuario: string;
    nmUsuario: string;
    telefone: string;
    guid: string;
    token: string;
    appVersion: string;
    systemOp: string;
    idStApp: number;
    flCadeirante: number;
    flReceiveInCommonBoxes: number;

    snMcm: string;
    stUsuario: number;
    flUserAdm: number;

    idComplemento: number;
    uuidTipoComplemento: string;
    vlComplemento: string;
    ordem: number;
}

/** `MLMODELONEGOCIO` ⨝ `MLOPERACAO` — passo 6 */
export interface RawBusinessModelRow {
    idModeloNegocio: number;
    idMlOperacao: number;
    dsModeloNegocio: string;
    dsOperacao: string;
    boxExclusivo: number;
    stModeloNegocio: number;
}

/** `MLUNIDADELOGICA` ⨝ `MLMODULE` ⨝ `MLMCM` — passo 6 */
export interface RawLogicalUnitRow {
    uuidUnidadeLogica: string;
    idModeloNegocio: number;
    idModule: number;
    snMcm: string;
    dsUnidade: string;
    stUnidadeLogica: number;
    dhAtivacao: Date;
}

/** Agregados de `MLTRANSACAO` — passo 8 */
export interface RawStatsRow {
    deliveriesTotal: number;
    deliveriesPending: number;
    lastTransactionAt: Date;
}

export interface RawSnapshotInput {
    header: RawCondoHeaderRow;
    unitKinds: RawUnitKindRow[];
    modulockers: RawModulockerRow[];
    unitValues: RawUnitValueRow[];
    residents: RawResidentRow[];
    businessModels: RawBusinessModelRow[];
    logicalUnits: RawLogicalUnitRow[];
    settings: LegacySnapshotSettingsInterface;
    stats: RawStatsRow;
    readAt: Date;
}

@Injectable()
export class LegacyCondoSnapshotAssembler {

    assemble(raw: RawSnapshotInput): LegacyCondoSnapshotInterface {

        return {
            condo: {
                uuidInstall: toText(raw.header.uuidInstall),
                idSite: toText(raw.header.idSite),
                description: toText(raw.header.description),
                // Sem `ISNULL`: install sem owner **precisa** chegar com nulo para o
                // ews034 emitir `CondoOwnerMissing`/`CondoCnpjMissing` (§5.8.2).
                cnpj: toText(raw.header.cnpj),
                razaoSocial: toText(raw.header.razaoSocial),
                // O objeto vem sempre, com os campos nulos: `AddressIncomplete` é
                // pendência **por campo** (§5.8.4) e a interface não declara o
                // endereço como opcional (§6.4).
                endereco: {
                    logradouro: toText(raw.header.logradouro),
                    numero: toText(raw.header.numero),
                    complemento: toText(raw.header.complemento),
                    bairro: toText(raw.header.bairro),
                    cep: toText(raw.header.cep),
                    cidade: toText(raw.header.cidade),
                    uf: toText(raw.header.uf),
                },
            },
            unitKinds: raw.unitKinds.map((row) => ({
                uuidTipoComplemento: toText(row.uuidTipoComplemento),
                dsComplemento: toText(row.dsComplemento),
                ordem: toNumber(row.ordem),
            })),
            unitValues: raw.unitValues.map((row) => ({
                snMcm: toText(row.snMcm),
                uuidTipoComplemento: toText(row.uuidTipoComplemento),
                vlComplemento: toText(row.vlComplemento),
                ordem: toNumber(row.ordem),
            })),
            modulockers: this.assembleModulockers(raw.modulockers),

            businessModels: this.assembleBusinessModels(raw.businessModels),
            logicalUnits: this.assembleLogicalUnits(raw.logicalUnits),
            settings: raw.settings,
            // O ews027 não lê o ews005: quem compõe o snapshot unificado é o ews034
            // (T3), chamando ews027 e ews005 (§6.2). Aqui o campo vai vazio.
            draftSettings: [],

            residents: this.assembleResidents(raw.residents),
            stats: {
                deliveriesTotal: toNumber(raw.stats?.deliveriesTotal) ?? 0,
                deliveriesPending: toNumber(raw.stats?.deliveriesPending) ?? 0,
                lastTransactionAt: toIso(raw.stats?.lastTransactionAt),
            },
            readAt: raw.readAt.toISOString(),
        };
    }

    /**
     * Agrupa a consulta plana em `MCM → módulos → boxes`.
     *
     * Os `LEFT JOIN` a jusante fazem MCM sem módulo e módulo sem box chegarem ao
     * snapshot; a presença de `IDMODULE`/`IDBOX` é o que distingue "sem filho" de
     * "filho existente" — nenhum registro é descartado em silêncio (R9).
     */
    private assembleModulockers(rows: RawModulockerRow[]): LegacyMcmSnapshotInterface[] {
        const mcms = new Map<string, LegacyMcmSnapshotInterface>();
        const modules = new Map<string, LegacyModuleInterface>();
        const boxes = new Set<string>();

        for (const row of rows) {
            const snMcm = toText(row.snMcm);

            if (!mcms.has(snMcm)) {
                mcms.set(snMcm, {
                    snMcm,
                    uuidMcm: toText(row.uuidMcm),
                    dsMcm: toText(row.dsMcm),
                    stMcm: toNumber(row.stMcm),
                    cahtaValidityMin: toNumber(row.cahtaValidityMin),
                    aprovacaoAutomatica: toNumber(row.aprovacaoAutomatica),
                    flBlockCadeirante: toNumber(row.flBlockCadeirante),
                    enableOfflinePickup: toNumber(row.enableOfflinePickup),
                    isBrokerModulocker: toNumber(row.isBrokerModulocker),
                    tecnologiaComunicacao: toNumber(row.tecnologiaComunicacao),
                    versaoTablet: toText(row.versaoTablet),
                    etiquetaMcm: toText(row.etiquetaMcm),
                    dhAtivacao: toIso(row.dhAtivacao),
                    managementnodejs: toNumber(row.managementnodejs),
                    isUpgraded: toNumber(row.isUpgraded),
                    modules: [],
                });
            }

            if (row.idModule === null || row.idModule === undefined) continue;

            const moduleKey = `${snMcm}#${row.idModule}`;
            if (!modules.has(moduleKey)) {
                const module: LegacyModuleInterface = {
                    idModule: toNumber(row.idModule),
                    nrOrder: toNumber(row.nrOrder),
                    snModule: toText(row.snModule),
                    idTemplateBox: toNumber(row.idTemplateBox),
                    skuTemplateBox: toText(row.skuTemplateBox),
                    dsTemplateBox: toText(row.dsTemplateBox),
                    boxes: [],
                };
                modules.set(moduleKey, module);
                mcms.get(snMcm).modules.push(module);
            }

            if (row.idBox === null || row.idBox === undefined) continue;

            const boxKey = `${moduleKey}#${row.idBox}`;
            if (boxes.has(boxKey)) continue;
            boxes.add(boxKey);

            const box: LegacyBoxInterface = {
                idBox: toNumber(row.idBox),
                tag: toNumber(row.tag),
                numero: toNumber(row.numero),
                linha: toNumber(row.linha),
                coluna: toNumber(row.coluna),
                tamanho: toText(row.tamanho),
                situacao: toNumber(row.situacao),
                // Insumo do T5: decodifica cadeirante/reserva/térmico (§1.6.6)
                idParametro: toNumber(row.idParametro),
            };
            modules.get(moduleKey).boxes.push(box);
        }

        return [...mcms.values()];
    }

    private assembleBusinessModels(rows: RawBusinessModelRow[]): LegacyBusinessModelInterface[] {
        return rows.map((row) => ({
            idModeloNegocio: toNumber(row.idModeloNegocio),
            idMlOperacao: toNumber(row.idMlOperacao),
            dsModeloNegocio: toText(row.dsModeloNegocio),
            dsOperacao: toText(row.dsOperacao),
            boxExclusivo: toNumber(row.boxExclusivo),
            stModeloNegocio: toNumber(row.stModeloNegocio),
        }));
    }

    private assembleLogicalUnits(rows: RawLogicalUnitRow[]): LegacyLogicalUnitInterface[] {
        return rows.map((row) => ({
            uuidUnidadeLogica: toText(row.uuidUnidadeLogica),
            idModeloNegocio: toNumber(row.idModeloNegocio),
            idModule: toNumber(row.idModule),
            snMcm: toText(row.snMcm),
            dsUnidade: toText(row.dsUnidade),
            stUnidadeLogica: toNumber(row.stUnidadeLogica),
            dhAtivacao: toIso(row.dhAtivacao),
        }));
    }

    /**
     * Agrupa `MLUSUARIO → vínculos por MCM → complementos`.
     *
     * A chave do agrupamento é `IDUSUARIO`, não `UUIDUSUARIO`: o UUID **não é
     * único** no legado — 618 usuários de QA têm 616 UUIDs distintos (§5.7.3).
     *
     * Nenhum filtro de cadastro completo: usuário com `MLCOMPLEMENTO` vazio
     * aparece, ao contrário de `user.service.ts:485-490` (§1.4).
     */
    private assembleResidents(rows: RawResidentRow[]): LegacyResidentInterface[] {
        const residents = new Map<number, LegacyResidentInterface>();
        const bonds = new Map<string, LegacyResidentBondInterface>();
        const complements = new Set<string>();

        for (const row of rows) {
            const idUsuario = toNumber(row.idUsuario);

            if (!residents.has(idUsuario)) {
                residents.set(idUsuario, {
                    // **A chave de idempotência do morador** (§5.7). Já era lida
                    // e usada para agrupar logo acima — só não era publicada, e
                    // sem ela o `resident_alias.legacyId` do destino nunca é
                    // alimentado: reimportar o condomínio duplicaria moradores
                    // em vez de reconhecê-los (R3).
                    idUsuario,
                    uuidUsuario: toText(row.uuidUsuario),
                    nmUsuario: toText(row.nmUsuario),
                    telefone: toText(row.telefone),
                    guid: toText(row.guid),
                    token: toText(row.token),
                    appVersion: toText(row.appVersion),
                    systemOp: toText(row.systemOp),
                    idStApp: toNumber(row.idStApp),
                    flCadeirante: toNumber(row.flCadeirante),
                    flReceiveInCommonBoxes: toNumber(row.flReceiveInCommonBoxes),
                    vinculos: [],
                });
            }

            const snMcm = toText(row.snMcm);
            const bondKey = `${idUsuario}#${snMcm}`;
            if (!bonds.has(bondKey)) {
                const bond: LegacyResidentBondInterface = {
                    snMcm,
                    stUsuario: toNumber(row.stUsuario),
                    flUserAdm: toNumber(row.flUserAdm),
                    complementos: [],
                };
                bonds.set(bondKey, bond);
                residents.get(idUsuario).vinculos.push(bond);
            }

            // `IDCOMPLEMENTO` distingue "usuário sem endereço" (LEFT JOIN sem linha)
            // de complemento com valor vazio — que é justamente o caso que a
            // sincronização normal descarta e a importação precisa preservar.
            if (row.idComplemento === null || row.idComplemento === undefined) continue;

            const complementKey = `${bondKey}#${row.idComplemento}`;
            if (complements.has(complementKey)) continue;
            complements.add(complementKey);

            bonds.get(bondKey).complementos.push({
                uuidTipoComplemento: toText(row.uuidTipoComplemento),
                vlComplemento: toText(row.vlComplemento),
                ordem: toNumber(row.ordem),
            });
        }

        return [...residents.values()];
    }
}
