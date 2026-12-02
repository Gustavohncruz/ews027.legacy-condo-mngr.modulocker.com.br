export declare enum LocalBusinessModel {
    Condo = 0,
    SelfStorage = 1,
    ThirdParty = 2
}
export interface LocalSettingsLogicalUnitInterface {
    uuid: string;
    description: string;
    serialNumber: string;
    moduleCode: string;
    businessModel: LocalBusinessModel;
    status: number;
    activatedAt?: string;
}
export interface LocalSettingsImportedFromInterface {
    legacyCondoId: string;
    pipelineId: string;
    at: string;
}
export interface LocalSettingsInterface {
    businessModel: LocalBusinessModel;
    legacyBusinessModelId?: number;
    legacyOperationId?: number;
    exclusiveBox: boolean;
    contactPhone?: string;
    delivererKind?: number;
    regularDeliveryMode?: number;
    logicalUnits: LocalSettingsLogicalUnitInterface[];
    importedFrom?: LocalSettingsImportedFromInterface;
}
