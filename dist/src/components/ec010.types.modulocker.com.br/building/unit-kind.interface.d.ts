import { IBaseEntity } from 'src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity';
import { IModulockerSet } from 'src/components/ec010.types.modulocker.com.br/modulocker/modulocker-set.interface';
export declare enum KindType {
    numerical = 0,
    list = 1,
    alpha = 2
}
export interface IBuildingKinds extends IBaseEntity {
    order: number;
    kind: string;
    type?: KindType | string;
    kindListValues?: string[];
    kindRegex?: string;
    building?: IBuilding | string;
}
export interface IBuildingUnitValue extends IBaseEntity {
    kind: IBuildingKinds | string;
    value: string;
}
export interface IBuildingUnit extends IBaseEntity {
    description?: string;
    values: IBuildingUnitValue[];
}
export interface IBuilding extends IBaseEntity {
    description?: string;
    units?: IBuildingUnit[];
    modulockers?: IModulockerSet[];
    kinds?: IBuildingKinds[];
    condo?: string;
    building?: string;
}
export interface ISwapKindOrder {
    first: string;
    second: string;
}
export interface IAddBuildingUnits {
    building: string;
    units: IBuildingUnit[];
}
export interface IRemoveBuildingUnits {
    building: string;
    units: string[];
}
export interface IUpdateBuildingUnit {
    id: string;
    description: string;
    values?: IBuildingUnitValue[];
}
