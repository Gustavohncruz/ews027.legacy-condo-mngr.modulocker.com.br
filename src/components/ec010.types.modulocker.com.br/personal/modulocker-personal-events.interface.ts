import { IBaseEntity } from "../baseEntity/iBaseEntity";
import { IModulockerSet } from "../modulocker/modulocker-set.interface";

export enum MlPersonalEventTypes {
    
    powerUp=0,
    boxDropOff=1,
    boxRelease=2,
    boxOutOfService=3,
    fullStatus=4,
    boxStatus=5,
    bridgeStatus=6
}

export interface IMlPersonalEventReply {
    /**
     *  número de série do Modulocker
     */
    serialNumber?: string;
    /**
     *  Modulocker Set
     */    
    modulocker?: IModulockerSet;
    /**
     *  transaction id
     */
    tid: number;        
    /**
     *  resultado da operação
     */
    result: string;
    /**
     *  timestamp da resposta
     */
    occouredAt: Date;
}

export interface IMlPersonalEvents extends IBaseEntity {
    /**
     * transaction id
     */
    tid: number;
    /**
     * tipo do evento
     */
    type: MlPersonalEventTypes;
    /**
     * argumentos
     */
    args?: any;
    /**
     * timestamp da execução
     */
    at: Date;
    /**
     * Resposta do rpc
     */
    reply?: IMlPersonalEventReply;
}