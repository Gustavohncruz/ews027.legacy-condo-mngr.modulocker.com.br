import { MlNotifMcmInterface } from "./MlNotifMcm.interface";
import { MlBox } from "../MlBox/MlBox.entity";
import { Modulocker } from "../MlMcm/Modulocker.entity";
export declare class MlNotifMcm implements MlNotifMcmInterface {
    idNotifMcm: number;
    dtNotif: Date;
    tpNotif: number;
    tgNotif: number;
    cdNotif: number;
    msg: string;
    dtComm: Date;
    argNotif: number;
    obj: string;
    box: MlBox;
    mcm: Modulocker;
}
