
export enum BoxDoorState {
    CLOSED = 0,
    OPENED = 1
}

export enum ModulockerDevicesCommState {
    ONLINE = 0,
    OFFLINE = 1
}

export enum ModulockerNetworkType {
    mobile = 0,
    wifi = 1,
    ethernet = 2
}

export enum ModulockerSirenState {
    off = 0,
    ringing = 1,
}

export interface IModulockerTransactionInfo {
    code: string;
    transactionState: string|number;
    transactionId: string; // Id da transação no banco do serviço        
    expiresAt: Date;
    toResidents?: string[];
}

export interface IModulockerBoxStatus {
    tag: number;
    uniqueId: string;
    doorState: BoxDoorState;
    inUse: boolean;
    localId?: string;
    isEnrolled: boolean;
    commState: ModulockerDevicesCommState;
    currentTransactionId?: string; // Id da transação no banco do tablet
    transactionInfo?: string;
}

export interface IModulockerModuleStatus {
    address: number;
    uniqueId: string;
    isEnrolled: boolean;
    commState: ModulockerDevicesCommState;
    boxes: IModulockerBoxStatus[];
}

export interface IModulockerCharger {
    isAcConnected: boolean;    
    isBatteryConnected: boolean;
    isBatteryCharged: boolean;
    voltage: number;        
}

export interface IModulockerSetStatus {
    ip: string;
    condoName?: string;
    siren: ModulockerSirenState;
    network: ModulockerNetworkType;    
    power: IModulockerCharger;
    modules: IModulockerModuleStatus[];
    serialNumber: string;
    version: string;
    updatedAt: Date;
}

export interface IBoxTransactionRequest {
    tag: number;
    serialNumber: string;
}