export interface LegacyDeviceImportBoxInterface {
    numero: number;
    tag: number;
    size: string;
    linha: number;
    coluna: number;
    idParametro: number;
}
export interface LegacyDeviceImportModuleInterface {
    nrOrder: number;
    idTemplateBox: number;
    dsTemplateBox: string;
    boxes: LegacyDeviceImportBoxInterface[];
    dsUnidade?: string;
}
export interface LegacyDeviceImportRequestInterface {
    serialNumber: string;
    uuidMcm: string;
    description: string;
    condoId: string;
    activated: boolean;
    modules: LegacyDeviceImportModuleInterface[];
}
