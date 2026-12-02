"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyCondoSnapshotAssembler = void 0;
exports.toIso = toIso;
exports.toNumber = toNumber;
exports.toText = toText;
const common_1 = require("@nestjs/common");
function toIso(value) {
    if (value === null || value === undefined)
        return null;
    const date = value instanceof Date ? value : new Date(value);
    return isNaN(date.getTime()) ? null : date.toISOString();
}
function toNumber(value) {
    if (value === null || value === undefined)
        return null;
    const parsed = Number(value);
    return isNaN(parsed) ? null : parsed;
}
function toText(value) {
    return value === null || value === undefined ? null : String(value);
}
let LegacyCondoSnapshotAssembler = class LegacyCondoSnapshotAssembler {
    assemble(raw) {
        return {
            condo: {
                uuidInstall: toText(raw.header.uuidInstall),
                idSite: toText(raw.header.idSite),
                description: toText(raw.header.description),
                cnpj: toText(raw.header.cnpj),
                razaoSocial: toText(raw.header.razaoSocial),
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
    assembleModulockers(rows) {
        const mcms = new Map();
        const modules = new Map();
        const boxes = new Set();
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
            if (row.idModule === null || row.idModule === undefined)
                continue;
            const moduleKey = `${snMcm}#${row.idModule}`;
            if (!modules.has(moduleKey)) {
                const module = {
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
            if (row.idBox === null || row.idBox === undefined)
                continue;
            const boxKey = `${moduleKey}#${row.idBox}`;
            if (boxes.has(boxKey))
                continue;
            boxes.add(boxKey);
            const box = {
                idBox: toNumber(row.idBox),
                tag: toNumber(row.tag),
                numero: toNumber(row.numero),
                linha: toNumber(row.linha),
                coluna: toNumber(row.coluna),
                tamanho: toText(row.tamanho),
                situacao: toNumber(row.situacao),
                idParametro: toNumber(row.idParametro),
            };
            modules.get(moduleKey).boxes.push(box);
        }
        return [...mcms.values()];
    }
    assembleBusinessModels(rows) {
        return rows.map((row) => ({
            idModeloNegocio: toNumber(row.idModeloNegocio),
            idMlOperacao: toNumber(row.idMlOperacao),
            dsModeloNegocio: toText(row.dsModeloNegocio),
            dsOperacao: toText(row.dsOperacao),
            boxExclusivo: toNumber(row.boxExclusivo),
            stModeloNegocio: toNumber(row.stModeloNegocio),
        }));
    }
    assembleLogicalUnits(rows) {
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
    assembleResidents(rows) {
        const residents = new Map();
        const bonds = new Map();
        const complements = new Set();
        for (const row of rows) {
            const idUsuario = toNumber(row.idUsuario);
            if (!residents.has(idUsuario)) {
                residents.set(idUsuario, {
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
                const bond = {
                    snMcm,
                    stUsuario: toNumber(row.stUsuario),
                    flUserAdm: toNumber(row.flUserAdm),
                    complementos: [],
                };
                bonds.set(bondKey, bond);
                residents.get(idUsuario).vinculos.push(bond);
            }
            if (row.idComplemento === null || row.idComplemento === undefined)
                continue;
            const complementKey = `${bondKey}#${row.idComplemento}`;
            if (complements.has(complementKey))
                continue;
            complements.add(complementKey);
            bonds.get(bondKey).complementos.push({
                uuidTipoComplemento: toText(row.uuidTipoComplemento),
                vlComplemento: toText(row.vlComplemento),
                ordem: toNumber(row.ordem),
            });
        }
        return [...residents.values()];
    }
};
exports.LegacyCondoSnapshotAssembler = LegacyCondoSnapshotAssembler;
exports.LegacyCondoSnapshotAssembler = LegacyCondoSnapshotAssembler = __decorate([
    (0, common_1.Injectable)()
], LegacyCondoSnapshotAssembler);
//# sourceMappingURL=legacy-condo-snapshot.assembler.js.map