import { IModulesFromSet } from './modulocker-modules-from-set.interface';
import { IModulockerSettings } from "../settings/modulocker-setting.interface";
import { IModulockerModule } from "./modulocker-module.interface";
import { SyncWorkerState } from 'src/components/ec001.base-entities.modulocker.com.br/sync-control/interface/sync-control.interface';
import { IBaseEntity } from '../baseEntity/iBaseEntity';
export declare enum ModulockerMode {
    condo = 0,
    personal = 1,
    mStore = 2,
    guardavolumes = 3,
    guardaVolumesOffline = 4
}
export declare enum ModulockerModeName {
    condo = "Condom\u00EDnios",
    personal = "Personal",
    mStore = "Multilojas",
    guardavolumes = "Guarda-Volumes",
    guardaVolumesOffline = "Guarda Volumes Offline"
}
export interface IModulockerCryptoKeys {
    aes: number[];
    iv: number[];
    hash: number[];
}
export interface ModulockerList {
    condoIdList: string[];
}
export interface IModulockerSet extends IBaseEntity {
    apiToken?: string;
    buildingUnitsSynched?: SyncWorkerState;
    usersSynched?: SyncWorkerState;
    code?: string;
    description: string;
    serialNumber?: string;
    modules?: IModulesFromSet[] | IModulockerModule[];
    settings?: IModulockerSettings;
    condoId?: string;
    condoName?: string;
    ownerId?: string;
    buildingId?: string;
    mode?: ModulockerMode;
    cryptoKeys?: any;
    isConnected?: boolean;
    enrolled?: boolean;
    gvOwnerId?: string;
}
export interface IModulockerAddSetting {
    modulocker: string;
    settings: string;
}
export interface IAddUnitToSet {
    modulocker: string;
    building: string;
}
export interface IModulockerTransactionsCount {
    toPick: number;
    expired: number;
}
