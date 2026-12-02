import { IBaseEntity } from "../baseEntity/iBaseEntity";
import { IModulockerSet } from "../modulocker/modulocker-set.interface";
export declare enum MlPersonalEventTypes {
    powerUp = 0,
    boxDropOff = 1,
    boxRelease = 2,
    boxOutOfService = 3,
    fullStatus = 4,
    boxStatus = 5,
    bridgeStatus = 6
}
export interface IMlPersonalEventReply {
    serialNumber?: string;
    modulocker?: IModulockerSet;
    tid: number;
    result: string;
    occouredAt: Date;
}
export interface IMlPersonalEvents extends IBaseEntity {
    tid: number;
    type: MlPersonalEventTypes;
    args?: any;
    at: Date;
    reply?: IMlPersonalEventReply;
}
