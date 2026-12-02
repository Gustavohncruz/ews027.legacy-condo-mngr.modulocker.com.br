import { EntityLifeState } from "../baseEntity/iBaseEntity";
import { IModulockerSet } from "../modulocker/modulocker-set.interface";


export enum ResidentSynchState {
    synched = 0,
    trySynch = 1,
    waitingToRetry = 2,
    notifiedModulocker = 3,
    errorOnSync = 4,
    // waitingForSynch = 5,
    // waitingForAck = 6,
}

/**
 * @description Guarda as informações do sincronismo do Modulocker
 */
 export interface IResidentSyncOnModulocker {
    user?: IModulockerResident;
    modulocker?: IModulockerSet;
    synchedAt: Date;
    synchCounter: number;
    synchState: ResidentSynchState;
}

export interface IModulockerResident {
    /**
     * id da conta de resident do usuário
     */
    id?: string;
    /**
     * Id da pessoa
     */
    systemUserId?: string;
    /**
     * id do usuário no cadastro Modulocker
     */
    userId?: string;
    /**
     * Nome do morador
     */
    name: string;
    /**
     * telefone do morador
     */
    phone?: string;
    /**
     *  Define se a conta é para pcd
     */
    isHandi?: boolean;
    /**
     * 
     */
    regularWhenHandi?: boolean;
    /**
     * Modulocker no qual o usuário será inserido/removido
     */
    condoId: string;
    /**
     * Nome do condomínio em que reside o usuário
     */
    condoName?: string;
    /**
     * Unidade na qual o usuário será vinculado
     */
    unitId?: string;
    /**
     * Array com os valores do endereço do usuário
     */
    unitValues?: any;    
    /**
     * Estado da entidade
     */
    state: EntityLifeState|string;
    /**
     * Data da operação de alteração/criação do cadastro do usuário
     */
    updatedAt: Date;
    /**
     * Intervalo de validade da credencial
     */
    ticketInterval?: number;
}

export interface IModulockerUnit {
    /**
     * Id da unidade
     */
    id?: string;
    /** 
     * complementos da unidade
     */
    unitValues?: any;
    /**
     * id do condominio
     */
    condoId?: string;
    /**
     * nome do condominio
     */
    condoName?: string;
    /**
     * usuarios
     */
    users?: IModulockerResident[];
    /**
     * tempo de expiração das credenciais
     */
    ticketInterval?: number;    
}