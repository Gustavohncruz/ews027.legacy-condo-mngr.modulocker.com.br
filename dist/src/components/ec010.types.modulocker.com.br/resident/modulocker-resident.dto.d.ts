import { EntityLifeState } from "../baseEntity/iBaseEntity";
import { IModulockerResident } from "./modulocker-resident.interface";
export declare class MlResidentSyncDTO implements IModulockerResident {
    id: string;
    name: string;
    phone: string;
    isHandi: boolean;
    regularWhenHandi: boolean;
    condoId: string;
    unitId?: string;
    state: EntityLifeState;
    updatedAt: Date;
}
