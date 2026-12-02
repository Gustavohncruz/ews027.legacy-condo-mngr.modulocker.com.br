import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
export type MlswStatusSection = 'all' | 'boxes' | 'bridges' | 'power' | 'build' | 'network';
export interface MlswStatusReadRequestInterface extends MlswProcedureRequestInterface {
    sections?: MlswStatusSection[];
}
export interface MlswStatusBoxRentInterface {
    id: string;
    userDoc: string;
    startedAt: string;
}
export type MlswBoxState = 'unenrolled' | 'available' | 'rented' | 'out_of_service';
export interface MlswStatusBoxInterface {
    tag: number;
    bridge: number;
    slot: number;
    enrolled: boolean;
    size: number;
    doorClosed: boolean;
    state: MlswBoxState;
    occupied: boolean;
    rent: MlswStatusBoxRentInterface | null;
}
export interface MlswStatusBridgeInterface {
    address: number;
    enrolled: boolean;
    online: boolean;
    isHdmi: boolean;
}
export interface MlswStatusPowerInterface {
    ac: boolean;
    battery: boolean;
}
export interface MlswStatusBuildInterface {
    appVersion: string;
    androidVersion: string;
    env: string;
}
export interface MlswStatusNetworkInterface {
    ip: string;
    mode: string;
}
export interface MlswStatusResultInterface {
    at: string;
    boxes?: MlswStatusBoxInterface[];
    bridges?: MlswStatusBridgeInterface[];
    power?: MlswStatusPowerInterface;
    build?: MlswStatusBuildInterface;
    network?: MlswStatusNetworkInterface;
}
