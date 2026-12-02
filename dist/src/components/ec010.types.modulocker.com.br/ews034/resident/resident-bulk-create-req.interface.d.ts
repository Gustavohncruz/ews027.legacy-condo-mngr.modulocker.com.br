import { ResidenCreatetUnitValueInterface } from "./resident-create-req.interface";
export interface ResidentBulkCreateItemInterface {
    name: string;
    units: ResidenCreatetUnitValueInterface[];
    isHandicap?: boolean;
    receiveOnlyOnHandiBoxes?: boolean;
    isIfoodUser?: boolean;
}
export interface ResidentBulkCreateReqInterface {
    phone: string;
    condoId: string;
    residents: ResidentBulkCreateItemInterface[];
}
export interface ResidentBulkCreateResInterface {
    accountId: string;
    identifierIds: string[];
}
export interface ResidentBulkReplaceItemInterface extends ResidentBulkCreateItemInterface {
    id?: string;
}
export interface ResidentBulkReplaceReqInterface {
    accountId: string;
    condoId: string;
    residents: ResidentBulkReplaceItemInterface[];
}
