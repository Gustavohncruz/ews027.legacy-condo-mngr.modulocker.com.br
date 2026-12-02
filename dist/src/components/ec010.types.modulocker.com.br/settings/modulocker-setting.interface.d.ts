export declare enum IModulockerSettingType {
    boolean = 0,
    number = 1,
    string = 2,
    enum = 3
}
export interface IModulockerSettingValue {
    key: string;
    type: IModulockerSettingType;
    value: any;
    enumValues?: string[];
    level?: number;
}
export interface IModulockerSettings {
    id?: string;
    name: string;
    description: string;
    settings: IModulockerSettingValue[];
}
export interface IMlSettingFromTemplate {
    templateId: string;
    name: string;
    description: string;
}
