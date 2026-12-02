import { IModulesFromSet } from './modulocker-modules-from-set.interface';
import { IModulockerSettings } from "../settings/modulocker-setting.interface";
import { IModulockerModule } from "./modulocker-module.interface";
import { SyncWorkerState } from 'src/components/ec001.base-entities.modulocker.com.br/sync-control/interface/sync-control.interface';
import { IBaseEntity } from '../baseEntity/iBaseEntity';


export enum ModulockerMode {
    condo = 0,
    personal = 1,
    mStore = 2,
    guardavolumes = 3,
    guardaVolumesOffline = 4
}

export enum ModulockerModeName {
    condo = 'Condomínios',
    personal = 'Personal',
    mStore = 'Multilojas',
    guardavolumes = 'Guarda-Volumes',
    guardaVolumesOffline = 'Guarda Volumes Offline'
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
    /**
     * token para autenticação na API
     */
    apiToken?: string;
    /**
     * 
     */
    buildingUnitsSynched?: SyncWorkerState;
    /**
     * 
     */
    usersSynched?: SyncWorkerState;

    /**
     * código do set
     */
    code?: string;
    /**
     * descrição do modulocker
     */
    description: string;
    /**
     * serialnumber do set
     */
    serialNumber?: string;    
    /**
     * Modules
     */
    modules?: IModulesFromSet[]|IModulockerModule[];
    /**
     * Configurações
     */
    settings?: IModulockerSettings;

    /**
     * Id do condomínio em que o Modulocker está instalado
     */
    condoId?: string;

    /**
     * Nome do condomínio
     */
    condoName?: string;

    /**
     * Id do owner do Modulocker
     */
    ownerId?: string;

    /**
     * 
     */
    buildingId?: string;

    /**
     * Indica o modo de operação do Modulocker
     */
    mode?: ModulockerMode;

    /**
     * Dados utilizados na geração do QR Code
     */
    cryptoKeys?: any;

    /**
     * Flag de conexão com o backend
     */
    isConnected?: boolean;

    enrolled?: boolean;

    /**
     * Id da empresa - Guarda Volumes
     */
    gvOwnerId?: string;
}

export interface IModulockerAddSetting {
    /**
     *  id do modulocker
     */
    modulocker: string;
    /**
     * id da configuração
     */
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