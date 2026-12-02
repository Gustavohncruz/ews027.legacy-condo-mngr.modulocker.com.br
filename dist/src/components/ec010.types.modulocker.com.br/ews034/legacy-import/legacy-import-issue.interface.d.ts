export declare enum LegacyImportSeverity {
    Blocker = "Blocker",
    Warning = "Warning"
}
export declare enum LegacyImportIssueKind {
    CondoCnpjMissing = "CondoCnpjMissing",
    CondoCnpjInvalid = "CondoCnpjInvalid",
    CondoOwnerMissing = "CondoOwnerMissing",
    CondoCnpjConflict = "CondoCnpjConflict",
    CondoNameConflict = "CondoNameConflict",
    CondoAlreadyImported = "CondoAlreadyImported",
    AddressIncomplete = "AddressIncomplete",
    BusinessModelCoercedToCondo = "BusinessModelCoercedToCondo",
    BusinessModelDivergentAcrossModules = "BusinessModelDivergentAcrossModules",
    BusinessModelInactive = "BusinessModelInactive",
    LogicalUnitWithoutModule = "LogicalUnitWithoutModule",
    SettingKeyUnmapped = "SettingKeyUnmapped",
    SettingDraftDivergence = "SettingDraftDivergence",
    SettingDraftMissing = "SettingDraftMissing",
    SettingConflictAcrossModulockers = "SettingConflictAcrossModulockers",
    SettingValueUncastable = "SettingValueUncastable",
    UnitKindOrderGap = "UnitKindOrderGap",
    UnitKindNoComplementKind = "UnitKindNoComplementKind",
    UnitValueEmpty = "UnitValueEmpty",
    UnitValueNormalization = "UnitValueNormalization",
    UnitValueNotInLegacyDefaults = "UnitValueNotInLegacyDefaults",
    UnitKindCountMismatch = "UnitKindCountMismatch",
    ModulockerLayoutUnderivable = "ModulockerLayoutUnderivable",
    BoxParametroUnknown = "BoxParametroUnknown",
    BoxTamperUnknown = "BoxTamperUnknown",
    ModulockerSerialConflict = "ModulockerSerialConflict",
    ResidentPhoneMissing = "ResidentPhoneMissing",
    ResidentNameMissing = "ResidentNameMissing",
    ResidentLegacyUuidDuplicated = "ResidentLegacyUuidDuplicated",
    ResidentMultipleUnits = "ResidentMultipleUnits",
    ResidentPhoneShared = "ResidentPhoneShared",
    ResidentDuplicateName = "ResidentDuplicateName",
    DeliveryUserUnresolved = "DeliveryUserUnresolved",
    DeliveryBoxUnresolved = "DeliveryBoxUnresolved",
    DeliveryStatusUnmapped = "DeliveryStatusUnmapped",
    DeliveryWithoutLocacao = "DeliveryWithoutLocacao",
    DeliveryTrailNonMonotonic = "DeliveryTrailNonMonotonic",
    DeliveryLegacyCodeCollision = "DeliveryLegacyCodeCollision"
}
export interface LegacyImportIssueInterface {
    kind: LegacyImportIssueKind;
    severity: LegacyImportSeverity;
    field?: string;
    message: string;
    resolution?: Record<string, any>;
    resolvedAt?: string;
}
