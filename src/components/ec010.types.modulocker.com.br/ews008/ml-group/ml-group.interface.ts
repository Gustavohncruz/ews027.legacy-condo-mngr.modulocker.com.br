import { MlGroupType } from "./ml-group-type.enum";

export interface MlGroupInterface {

    ownerId: string;
    ownerDescription: string;
    type: MlGroupType;
    address: string;
    validityMinutes: number;
}