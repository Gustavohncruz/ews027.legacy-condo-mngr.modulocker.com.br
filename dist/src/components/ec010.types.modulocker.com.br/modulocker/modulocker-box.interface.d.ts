import { IBaseEntity } from "../baseEntity/iBaseEntity";
export declare enum ModulockerBoxSize {
    P = 0,
    M = 1,
    G = 2,
    GG = 3,
    XG = 4,
    C = 5
}
export declare enum ModulockerBoxSizeNames {
    P = "P",
    M = "M",
    G = "G",
    GG = "GG",
    XG = "XG",
    C = "C"
}
export declare enum ModulockerBoxState {
    unavailable = 0,
    availableForOperations = 1,
    lockedForOperations = 2,
    violated = 3
}
export interface IModulockerBox extends IBaseEntity {
    tag?: number;
    relativeTag?: number;
    size?: ModulockerBoxSize | ModulockerBoxSizeNames;
    isRegularReservable: boolean;
    isHandi: boolean;
    isTamper: boolean;
    isThermal: boolean;
    graphSlot?: number;
    slot?: number;
    enrolled?: boolean;
    currentTransaction?: string;
    currentUsers?: string[];
    boxState?: ModulockerBoxState;
}
