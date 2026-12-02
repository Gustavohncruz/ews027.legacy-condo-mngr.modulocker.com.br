import { ModulockerBoxSize } from "../modulocker/modulocker-box.interface";
export declare enum ModulockerPersonalBoxState {
    available = 0,
    rented = 1,
    outOfService = 2
}
export interface IModulockerPersonalTransaction {
    id: number;
    user: number;
}
export interface IModulockerPersonalBoxStatus {
    tag: number;
    size: ModulockerBoxSize;
    enrolled: boolean;
    online: boolean;
    opened: boolean;
    tampered: boolean;
    status: ModulockerPersonalBoxState;
    transaction: IModulockerPersonalTransaction;
}
export interface IModulockerPersonalBridge {
    address: number;
    serialNumber: string;
    enrolled: boolean;
    online: boolean;
}
export interface IModulockerPersonalSetStatus {
    boxes: IModulockerPersonalBoxStatus;
    bridges: IModulockerPersonalBridge;
    version: string;
    date: Date;
}
