import { DataSource } from "typeorm";
import { ModulockerDispatchStatusService } from "../condo-admin/modulocker-dispatch-status.service";
export declare class RegistryRefusedError extends Error {
}
export declare class RegistryConflictError extends Error {
}
export interface RegistryOwnerChanges {
    razaoSocial?: string;
    cnpj?: string;
}
export interface RegistryAddressChanges {
    street?: string;
    number?: string;
    district?: string;
    zipCode?: string;
    cityId?: number;
}
export interface RegistryModulockerChanges {
    site?: string;
    condoDescription?: string;
    integratorId?: number | null;
    description?: string;
    statusId?: number;
    automaticApprove?: boolean;
    serialNumber?: string;
    ip?: string;
    cahtaValidityMinutes?: number;
    partnerId?: number;
    modalityId?: number;
    contractTypeId?: number;
    conciergeTypeId?: number;
    notes?: string;
    blockHandicap?: boolean;
    protobufferId?: number;
}
export interface RegistryDeliverySettings {
    deliverer?: number;
    sirenMode?: number;
    regularDeliveryMode?: number;
    viewQrCode?: boolean;
}
export interface RegistryBoxChange {
    tag: number;
    parameterId?: number;
    handicap?: boolean;
    reserved?: boolean;
    thermal?: boolean;
}
export interface RegistryNewModule {
    templateId: number;
    description?: string;
    notes?: string;
    order?: number;
}
export interface RegistryNewModulocker {
    razaoSocial: string;
    cnpj?: string;
    address: Required<RegistryAddressChanges>;
    site?: string;
    integratorId?: number;
    description?: string;
    cahtaValidityMinutes?: number;
    ip?: string;
    notes?: string;
    statusId?: number;
    automaticApprove?: boolean;
    partnerId?: number;
    modalityId?: number;
    contractTypeId?: number;
    conciergeTypeId?: number;
    blockHandicap?: boolean;
    protobufferId?: number;
    complementTypeIds?: number[];
    modules: RegistryNewModule[];
}
export type RegistryParameterKind = 'mcm' | 'operational';
export declare class RegistryCommandService {
    private readonly dataSource;
    private readonly dispatch;
    private static readonly NO_IP;
    private static readonly TASK_NOTE;
    private static readonly IPV4;
    constructor(dataSource: DataSource, dispatch: ModulockerDispatchStatusService);
    createModulocker(body: RegistryNewModulocker): Promise<string>;
    updateOwner(uuid: string, changes: RegistryOwnerChanges): Promise<void>;
    updateAddress(uuid: string, changes: RegistryAddressChanges): Promise<void>;
    private copyAddressToOwner;
    addComplementType(uuid: string, typeId: number): Promise<void>;
    replaceComplementType(uuid: string, typeId: number, newTypeId: number): Promise<void>;
    deleteComplementType(uuid: string, typeId: number): Promise<void>;
    reorderComplementTypes(uuid: string, typeIds: number[]): Promise<void>;
    updateModulocker(uuid: string, changes: RegistryModulockerChanges): Promise<void>;
    updateDeliverySettings(uuid: string, settings: RegistryDeliverySettings): Promise<void>;
    updateModule(uuid: string, moduleId: number, changes: {
        description?: string;
        bridgeAddr?: number;
    }): Promise<void>;
    addModule(uuid: string, module: RegistryNewModule): Promise<number>;
    private insertModule;
    updateBoxes(uuid: string, boxes: RegistryBoxChange[]): Promise<void>;
    listParameters(uuid: string, kind: RegistryParameterKind): Promise<Array<{
        key: string;
        value: string;
    }>>;
    updateParameter(uuid: string, kind: RegistryParameterKind, key: string, value: string): Promise<void>;
    private write;
    private mcmOf;
    private propagateDescription;
    private static groupName;
    private applyBlockWhatsapp;
    private insertAutomaticUser;
    private ensureGroups;
    private hasComplementType;
    private static upsertMcmParameter;
    private static update;
    private static requireRow;
    private static parameterTable;
    private static text;
    private static required;
}
