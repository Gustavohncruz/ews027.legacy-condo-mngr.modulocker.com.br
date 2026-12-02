/**
 * Enums do item de resolução — PROPOSTA-IMPORTACAO-LEGADO §5.2.
 *
 * `tbl_018_legacy_import_item` é a "tabela de resolução": uma linha por objeto a
 * importar, com `sourceData` (como veio do legado, read-only na UI) e
 * `targetData` (o de-para, editável pelo operador). Os três enums desta tabela
 * ficam juntos porque descrevem a mesma linha.
 */

/**
 * Seção do item. A ordem de aplicação entre seções é dependência dura (R6) — o
 * `order` da linha ordena **dentro** da seção, não entre elas.
 */
export enum LegacyImportSection {
    Condo = 'Condo',
    BusinessModel = 'BusinessModel',
    CondoSetting = 'CondoSetting',
    ComplementKind = 'ComplementKind',
    UnitKind = 'UnitKind',
    UnitKindValue = 'UnitKindValue',
    Unit = 'Unit',
    Modulocker = 'Modulocker',
    LocalSetting = 'LocalSetting',
    ModulockerSetting = 'ModulockerSetting',
    Resident = 'Resident',
    Delivery = 'Delivery',
}

/** Desfecho decidido pelo operador na curadoria. Default `Pending` (§5.2) */
export enum LegacyImportDecision {
    Pending = 'Pending',
    Approved = 'Approved',
    Skipped = 'Skipped',
}

/** Resultado da aplicação do item. Default `Planned` (§5.2) */
export enum LegacyImportItemStatus {
    Planned = 'Planned',
    Applied = 'Applied',
    Failed = 'Failed',
}
