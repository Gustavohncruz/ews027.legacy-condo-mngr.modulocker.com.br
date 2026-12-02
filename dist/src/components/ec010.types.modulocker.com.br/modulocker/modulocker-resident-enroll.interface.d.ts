import { IModulockerSet } from "./modulocker-set.interface";
export interface ModulockerResidentEnroll {
    qrcode: string;
    code: string;
    serialNumber?: string;
    modulocker?: IModulockerSet;
}
