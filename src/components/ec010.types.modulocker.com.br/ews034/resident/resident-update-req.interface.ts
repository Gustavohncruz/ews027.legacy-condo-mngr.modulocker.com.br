import { ResidenCreatetUnitValueInterface, ResidentCondosInterface } from "./resident-create-req.interface";

export interface ResidentUpdateReqInterface {
    id: string;
    name?: string;
    phone?: string;
    firebaseToken?: string;
    guid?: string;
    isHandicap?: boolean;
    receiveOnlyOnHandiBoxes?: boolean;
    isIfoodUser?: boolean;
    appVersion?: string;
    appOS?: string;
    condos: ResidentCondosInterface[];
}
