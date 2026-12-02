import { IBaseEntity } from "../baseEntity/iBaseEntity";
import { IModulockerModule } from "./modulocker-module.interface";
export interface IModulesFromSet extends IBaseEntity {
    address: number;
    module: IModulockerModule | string;
}
