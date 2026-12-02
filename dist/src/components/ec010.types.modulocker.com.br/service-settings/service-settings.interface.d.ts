export type ServiceSettingsFieldType = 'string' | 'number' | 'boolean' | 'enum' | 'json' | 'url';
export interface ServiceSettingsFieldInterface {
    key: string;
    label: string;
    description?: string;
    type: ServiceSettingsFieldType;
    secret?: boolean;
    required?: boolean;
    enumValues?: string[];
}
export interface ServiceSettingsActorInterface {
    userId: string;
    userName: string;
    userEmail?: string;
    userRole?: string;
}
export interface ServiceSettingsSectionSnapshotInterface {
    key: string;
    label: string;
    revision: number;
    fields: ServiceSettingsFieldInterface[];
    values: Record<string, any>;
}
export interface ServiceSettingsSnapshotInterface {
    serviceName: string;
    sections: ServiceSettingsSectionSnapshotInterface[];
}
export interface ServiceSettingsPutRequestInterface {
    section: string;
    values: Record<string, any>;
    actor: ServiceSettingsActorInterface;
}
export interface ServiceSettingsPutResultInterface {
    section: string;
    revision: number;
    changedPaths: string[];
}
