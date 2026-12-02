export interface SettingsInterface {
    key: string;
    value: string;
}

export interface DeviceTEFSettingsInterface {
    device: string;
    settings: SettingsInterface[];
}