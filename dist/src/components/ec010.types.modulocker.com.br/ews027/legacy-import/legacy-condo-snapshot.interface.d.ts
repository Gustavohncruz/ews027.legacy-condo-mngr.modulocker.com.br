import { LegacyBusinessModelInterface, LegacyLogicalUnitInterface } from "./legacy-business-model.interface";
import { LegacySnapshotDraftSettingInterface, LegacySnapshotSettingsInterface } from "./legacy-settings.interface";
export interface LegacyCondoAddressInterface {
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cep: string;
    cidade: string;
    uf: string;
}
export interface LegacyCondoHeaderInterface {
    uuidInstall: string;
    idSite: string;
    description: string;
    cnpj: string;
    razaoSocial: string;
    endereco: LegacyCondoAddressInterface;
}
export interface LegacyUnitKindInterface {
    uuidTipoComplemento: string;
    dsComplemento: string;
    ordem: number;
}
export interface LegacyUnitValueInterface {
    snMcm: string;
    uuidTipoComplemento: string;
    vlComplemento: string;
    ordem: number;
}
export interface LegacyBoxInterface {
    idBox: number;
    tag: number;
    numero: number;
    linha: number;
    coluna: number;
    tamanho: string;
    situacao: number;
    idParametro: number;
}
export interface LegacyModuleInterface {
    idModule: number;
    nrOrder: number;
    snModule: string;
    idTemplateBox: number;
    skuTemplateBox: string;
    dsTemplateBox: string;
    boxes: LegacyBoxInterface[];
}
export interface LegacyMcmSnapshotInterface {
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
    dhAtivacao: string;
    managementnodejs: number;
    isUpgraded: number;
    modules: LegacyModuleInterface[];
}
export interface LegacyResidentComplementInterface {
    uuidTipoComplemento: string;
    vlComplemento: string;
    ordem: number;
}
export interface LegacyResidentBondInterface {
    snMcm: string;
    stUsuario: number;
    flUserAdm: number;
    complementos: LegacyResidentComplementInterface[];
}
export interface LegacyResidentInterface {
    idUsuario: number;
    uuidUsuario: string;
    nmUsuario: string;
    telefone: string;
    guid: string;
    token: string;
    appVersion: string;
    systemOp: string;
    idStApp?: number;
    flCadeirante: number;
    flReceiveInCommonBoxes: number;
    vinculos: LegacyResidentBondInterface[];
}
export interface LegacySnapshotStatsInterface {
    deliveriesTotal: number;
    deliveriesPending: number;
    lastTransactionAt: string;
}
export interface LegacyCondoSnapshotInterface {
    condo: LegacyCondoHeaderInterface;
    unitKinds: LegacyUnitKindInterface[];
    unitValues: LegacyUnitValueInterface[];
    modulockers: LegacyMcmSnapshotInterface[];
    businessModels: LegacyBusinessModelInterface[];
    logicalUnits: LegacyLogicalUnitInterface[];
    settings: LegacySnapshotSettingsInterface;
    draftSettings: LegacySnapshotDraftSettingInterface[];
    residents: LegacyResidentInterface[];
    stats: LegacySnapshotStatsInterface;
    readAt: string;
}
