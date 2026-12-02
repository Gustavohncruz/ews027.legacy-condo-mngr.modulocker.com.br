import { MlBoxInterface } from "../MlBox/MlBox.interface";
import { ModulockerInterface } from "../MlMcm/Modulocker.interface";
export interface MlNotifMcmInterface {
    dtNotif: Date;
    tpNotif: number;
    tgNotif: number;
    cdNotif: number;
    tag?: number;
    msg?: string;
    argNotif?: number;
    obj?: string;
    box?: MlBoxInterface;
    mcm: ModulockerInterface;
}
