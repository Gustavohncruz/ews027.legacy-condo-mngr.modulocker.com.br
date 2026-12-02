import { IModulockerSettingType } from "../settings/modulocker-setting.interface";
export interface IModulockerBaseSettingValue {
    key: string;
    value: any;
    type: IModulockerSettingType;
}
