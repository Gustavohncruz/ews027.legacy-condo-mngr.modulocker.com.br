import { EntityLifeState } from "../baseEntity/iBaseEntity";
import { IModulockerSet } from "../modulocker/modulocker-set.interface";
export declare enum ResidentSynchState {
    synched = 0,
    trySynch = 1,
    waitingToRetry = 2,
    notifiedModulocker = 3,
    errorOnSync = 4
}
export interface IResidentSyncOnModulocker {
    user?: IModulockerResident;
    modulocker?: IModulockerSet;
    synchedAt: Date;
    synchCounter: number;
    synchState: ResidentSynchState;
}
export interface IModulockerResident {
    id?: string;
    systemUserId?: string;
    userId?: string;
    name: string;
    phone?: string;
    isHandi?: boolean;
    regularWhenHandi?: boolean;
    condoId: string;
    condoName?: string;
    unitId?: string;
    unitValues?: any;
    state: EntityLifeState | string;
    updatedAt: Date;
    ticketInterval?: number;
}
export interface IModulockerUnit {
    id?: string;
    unitValues?: any;
    condoId?: string;
    condoName?: string;
    users?: IModulockerResident[];
    ticketInterval?: number;
}
