export interface LegacyDraftSettingsReadRequestInterface {
    serialNumbers: string[];
}
export interface LegacyDraftSettingsReadItemInterface {
    serialNumber: string;
    code: string;
    setting: Record<string, any>;
}
