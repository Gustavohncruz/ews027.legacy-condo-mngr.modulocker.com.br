export interface LegacyOperationalSettingInterface {
    snMcm: string;
    chave: string;
    valor: string;
}
export interface LegacyMcmSettingInterface {
    snMcm: string;
    chave: string;
    valor: string;
}
export interface LegacySnapshotSettingsInterface {
    operational: LegacyOperationalSettingInterface[];
    mcm: LegacyMcmSettingInterface[];
}
export interface LegacySnapshotDraftSettingInterface {
    snMcm: string;
    code: string;
    setting: Record<string, any>;
}
