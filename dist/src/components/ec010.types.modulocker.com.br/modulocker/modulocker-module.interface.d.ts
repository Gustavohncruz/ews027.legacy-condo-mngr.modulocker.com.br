import { IBaseEntity } from "../baseEntity/iBaseEntity";
import { IModulockerBox } from "./modulocker-box.interface";
export interface IModulockerModule extends IBaseEntity {
    code?: string;
    description?: string;
    isHmi?: boolean;
    address?: number;
    enrolled?: boolean;
    boxes: IModulockerBox[];
    template?: IModulockerModule;
}
