import { IBaseEntity } from "../baseEntity/iBaseEntity";

export enum ModulockerBoxSize {
    P  = 0,
    M  = 1,
    G  = 2,
    GG = 3,
    XG = 4,
    C  = 5
}

export enum ModulockerBoxSizeNames {
    P = 'P',
    M = 'M',
    G = 'G',
    GG = 'GG',
    XG = 'XG',
    C = 'C'
}

export enum ModulockerBoxState {
    unavailable=0,
    availableForOperations=1,
    lockedForOperations=2,
    violated=3,
}

export interface IModulockerBox extends IBaseEntity {
    /**
     * Número impresso na porta do box
     */
    tag?: number;
    /**
     * 
     */
    relativeTag?: number;
    /**
     * Tamanho do box
     */
    size?: ModulockerBoxSize|ModulockerBoxSizeNames;

    /**
     * Indica se o box é listado para usários reguladores
     */
    isRegularReservable: boolean;
    /**
     * Indica se o box é destinado a usuários com necessidades especiais
     */
    isHandi: boolean;
    /**
     * Indica se o box monitora a entrada de tamper
     */
    isTamper: boolean;
    /**
     * Indica se o box é térmico ou para recebimento de alimentos
     */
    isThermal: boolean;
    /**
     * Posição do box no grid do tablet
     */
    graphSlot?: number;
    /**
     * Slot para comunicação com o driver
     */    
    slot?: number;
    /**
     * Indica se o box está registrado ou não
     */
    enrolled?: boolean;

    /**
     *  Id da transação corrente
     */
    currentTransaction?: string;

    /**
     * Id dos usuários correntes
     */
    currentUsers?: string[];

    /**
     * Estado corrente do box
     */
    boxState?: ModulockerBoxState;    
}