import { LegacyCondoSnapshotInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-snapshot.interface";
import { LegacySnapshotSettingsInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-settings.interface";
export declare function toIso(value: unknown): string;
export declare function toNumber(value: unknown): number;
export declare function toText(value: unknown): string;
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
export interface RawUnitKindRow {
    uuidTipoComplemento: string;
    dsComplemento: string;
    ordem: number;
}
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
export interface RawUnitValueRow {
    snMcm: string;
    uuidTipoComplemento: string;
    vlComplemento: string;
    ordem: number;
}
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
export interface RawBusinessModelRow {
    idModeloNegocio: number;
    idMlOperacao: number;
    dsModeloNegocio: string;
    dsOperacao: string;
    boxExclusivo: number;
    stModeloNegocio: number;
}
export interface RawLogicalUnitRow {
    uuidUnidadeLogica: string;
    idModeloNegocio: number;
    idModule: number;
    snMcm: string;
    dsUnidade: string;
    stUnidadeLogica: number;
    dhAtivacao: Date;
}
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
export declare class LegacyCondoSnapshotAssembler {
    assemble(raw: RawSnapshotInput): LegacyCondoSnapshotInterface;
    private assembleModulockers;
    private assembleBusinessModels;
    private assembleLogicalUnits;
    private assembleResidents;
}
