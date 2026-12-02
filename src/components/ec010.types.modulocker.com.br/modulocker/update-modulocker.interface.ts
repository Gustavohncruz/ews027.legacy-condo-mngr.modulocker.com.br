import { EntityLifeState } from "../baseEntity/iBaseEntity";

export interface UpdateModulockerInterface {
    modId: string;
    serialNumber: string;
    description: string;
    state: EntityLifeState;
}