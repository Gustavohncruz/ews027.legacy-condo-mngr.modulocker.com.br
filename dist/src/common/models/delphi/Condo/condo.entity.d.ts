import { CondoLegacyInterface } from "./condo.interface";
import { MlMcm } from "../MlMcm/MlMcm.entity";
export declare class MlInstall implements CondoLegacyInterface {
    idx: number;
    site: string;
    id: string;
    description: string;
    idIntegrador: number;
    idOwner: number;
    mcms: MlMcm[];
    serialize(): this;
}
