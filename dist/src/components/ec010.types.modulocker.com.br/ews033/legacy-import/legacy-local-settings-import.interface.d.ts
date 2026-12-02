import { LocalSettingsInterface } from "../local-settings/local-settings.interface";
export interface LocalSettingUplaInterface {
    key: string;
    value: any;
}
export interface LegacyLocalSettingsImportModulockerInterface {
    serialNumber: string;
    settings: LocalSettingUplaInterface[];
    draftSettingCode?: string;
}
export interface LegacyLocalSettingsImportRequestInterface {
    condoId: string;
    localSettings: LocalSettingsInterface;
    modulockers: LegacyLocalSettingsImportModulockerInterface[];
}
