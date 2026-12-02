import { IBaseEntity } from "src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity";
import { ModulockerBoxSize } from "src/components/ec010.types.modulocker.com.br/modulocker/modulocker-box.interface";
import { ITransactionEvent, TransactionMode } from "src/components/ec010.types.modulocker.com.br/transactions/ml-transaction-event.interface";
import { IBackendEvent } from "./backendEvents.interface";

/**
 * 
 */
export enum TransactionPickMode {
    admin = 0,
    resident = 1
}

/**
 * 
 */
export enum TransactionStates {
    BeginCreated = 0,
    JustCreated = 1,
    WaitingDoorCloseOnDelivery = 2,
    WaitingNotifyResident = 4,
    ErrorOnNotifyResident = 5,
    WaitingPickup = 6,
    TamperdonWaitingPickup = 7,
    NotifyExpired = 8,
    ExpiredOnPickup = 9,
    ErrorOnDoorOpenOnPickup = 11,
    Picked = 12,
    DoorLeftOpenOnPickup = 13,
    FinishedPickedByAdmin = 14,
    FinishedPickedByResident = 15,
    FinishedForced = 16,
    // Estados para cancelar a transação    
    SendActionCanceling = 17,
    WaitingActionReplyForCanceling = 18,
    ErrorOnCanceling = 19,
    WaitingAckForCanceling = 20,    
    // Estados para enviar o resolver box
    SendActionResolveDoor = 21,
    WaitingActionReplyForResolveDoor = 22,
    ErrorOnActionResolveDoor = 23,
    WaitingAckForDoorResolve = 24,
    // Estdos para resolver a transação com porta aberta
    SendActionResolveTransaction = 25,
    WaitingActionReplyForResolveTransaction = 26,
    ErrorOnActionReplyResolveTransaction = 27,
    WaitingAckForResolveTransaction = 28,
    // Estados para renovar a transação
    SendActionToRenewTransaction = 29,
    WaitingActionReplyForRenewTransaction = 30,
    ErrorOnRenewTransaction = 31,
    WaitingAckForRenewTransaction = 32,
    // Estados da coleta
    WaitingCollect = 33,
    ErrorOnCreateCollect = 34,
    // Estados para gerar a coleta no hardware
    SendActionToCollect = 35,
    WaitingActionReplyForCollection = 36,
    ErrorOnSendCollect = 37,
    WaitingAckForCollect = 38,
    // Estado final das transações coletadas
    FinishedCollected = 39,
    // Coleta expirada
    ExpiredCollect = 40,
    CorreiosCanceledByCarteiro = 41,
    CorreiosCanceledByCondoManager = 42
}

export const ActiveTransactionStates: TransactionStates[] = [
    TransactionStates.BeginCreated,
    TransactionStates.JustCreated,
    TransactionStates.WaitingDoorCloseOnDelivery,
    TransactionStates.WaitingNotifyResident,
    TransactionStates.ErrorOnNotifyResident,
    TransactionStates.WaitingPickup,
    TransactionStates.TamperdonWaitingPickup,
    TransactionStates.NotifyExpired,
    TransactionStates.ExpiredOnPickup,
    TransactionStates.ErrorOnDoorOpenOnPickup,
    TransactionStates.Picked,
    TransactionStates.DoorLeftOpenOnPickup,    
    TransactionStates.SendActionCanceling,
    TransactionStates.WaitingActionReplyForCanceling,
    TransactionStates.ErrorOnCanceling,
    TransactionStates.WaitingAckForCanceling,    
    TransactionStates.SendActionResolveDoor,
    TransactionStates.WaitingActionReplyForResolveDoor,
    TransactionStates.ErrorOnActionResolveDoor,
    TransactionStates.WaitingAckForDoorResolve,
    TransactionStates.SendActionResolveTransaction,
    TransactionStates.WaitingActionReplyForResolveTransaction,
    TransactionStates.ErrorOnActionReplyResolveTransaction,
    TransactionStates.WaitingAckForResolveTransaction,
    TransactionStates.SendActionToRenewTransaction,
    TransactionStates.WaitingActionReplyForRenewTransaction,
    TransactionStates.ErrorOnRenewTransaction,
    TransactionStates.WaitingAckForRenewTransaction,
    TransactionStates.WaitingCollect,
    TransactionStates.ErrorOnCreateCollect,
    TransactionStates.SendActionToCollect,
    TransactionStates.WaitingActionReplyForCollection,
    TransactionStates.ErrorOnSendCollect,
    TransactionStates.WaitingAckForCollect,
    TransactionStates.ExpiredCollect
]

export const TransactionFinalStates: TransactionStates[] = [
    TransactionStates.FinishedForced,
    TransactionStates.FinishedPickedByAdmin,
    TransactionStates.FinishedPickedByResident,
    TransactionStates.FinishedForced,
    TransactionStates.FinishedCollected,
    TransactionStates.Picked,
    TransactionStates.FinishedCollected,
    TransactionStates.CorreiosCanceledByCarteiro,
    TransactionStates.CorreiosCanceledByCondoManager
]

export const TransactionPendingOperations: TransactionStates[] = [    
    TransactionStates.SendActionCanceling,
    TransactionStates.WaitingActionReplyForCanceling,
    TransactionStates.WaitingAckForCanceling,    
    TransactionStates.SendActionResolveDoor,
    TransactionStates.WaitingActionReplyForResolveDoor,
    TransactionStates.WaitingAckForDoorResolve,
    TransactionStates.SendActionResolveTransaction,
    TransactionStates.WaitingActionReplyForResolveTransaction,
    TransactionStates.WaitingAckForResolveTransaction,
    TransactionStates.SendActionToRenewTransaction,
    TransactionStates.WaitingActionReplyForRenewTransaction,
    TransactionStates.WaitingAckForRenewTransaction,   
    TransactionStates.SendActionToCollect,
    TransactionStates.WaitingActionReplyForCollection,
    TransactionStates.WaitingAckForCollect,    
]

export enum TransactionStatesLabels {
    BeginCreated = 'Iniciando transação',
    JustCreated = 'Transação criada',
    WaitingDoorCloseOnDelivery = 'Aguardando fechamento da porta',
    WaitingNotifyResident = 'Notificando destinatário',
    ErrorOnNotifyResident = 'Erro ao notificar destinatário',
    WaitingPickup = 'A retirar',
    TamperdonWaitingPickup = 'Violado',
    NotifyExpired = 'Notificação expirada',
    ExpiredOnPickup = 'Prazo de retirada expirado',
    ErrorOnDoorOpenOnPickup = 'Erro ao abrir a porta na retirada',
    Picked = 'Retirado',
    DoorLeftOpenOnPickup = 'Porta aberta após a retirada',
    FinishedPickedByAdmin = 'Retirado pelo admin',
    FinishedPickedByResident = 'Retirado pelo destinatário',
    FinishedForced = 'Cancelada',
    // Estados para cancelar a transação    
    SendActionCanceling = 'Enviando cancelamento (1)',
    WaitingActionReplyForCanceling = 'Enviando cancelamento (2)',
    ErrorOnCanceling = 'Erro ao cancelar',
    WaitingAckForCanceling = 'Enviando cancelamento (3)',    
    // Estados para enviar o resolver box
    SendActionResolveDoor = 'Enviando resolução da porta (1)',
    WaitingActionReplyForResolveDoor = 'Enviando resolução da porta (2)',
    ErrorOnActionResolveDoor = 'Erro ao resolver a porta',
    WaitingAckForDoorResolve = 'Enviando resolução da porta (3)',
    // Estdos para resolver a transação com porta aberta
    SendActionResolveTransaction = 'Enviando resolução da transação (1)',
    WaitingActionReplyForResolveTransaction = 'Enviando a resolução da transação (2)',
    ErrorOnActionReplyResolveTransaction = 'Erro ao resolver a transação',
    WaitingAckForResolveTransaction = 'Enviando a resolução da transação (3)',
    // Estados para renovar a transação
    SendActionToRenewTransaction = 'Enviando renovação (1)',
    WaitingActionReplyForRenewTransaction = 'Enviando a renovação (2)',
    ErrorOnRenewTransaction = 'Erro ao renovar',
    WaitingAckForRenewTransaction = 'Enviando a renovação (3)',
    // Estados da coleta
    WaitingCollect = 'A coletar',
    ErrorOnCreateCollect = 'Erro ao criar coleta',
    // Estados para gerar a coleta no hardware
    SendActionToCollect = 'Enviando coleta (1)',
    WaitingActionReplyForCollection = 'Enviando coleta (2)',
    ErrorOnSendCollect = 'Erro ao criar coleta',
    WaitingAckForCollect = 'Enviando coleta (3)',
    // Estado final das transações coletadas
    FinishedCollected = 'Coletado',
    // Coleta expirada
    ExpiredCollect = 'Coleta expirada',
    CorreiosCanceledByCarteiro = 'Cancelada pelo Carteiro',
    CorreiosCanceledByCondoManager = 'Cancelada pelo Síndico'
}

export enum TransactionPublicStatesRaw {
    to_pick = 'to_pick',
    picked = 'picked',
    to_collect = 'to_collect',
    expired_collect = 'expired_collect',
    collected = 'collected',
    expired = 'expired',
    pending = 'pending',
    finished = 'finished',
    tampered = 'tampered'
}

export enum TransactionPublicStates {
    to_pick = 'A retirar',
    picked = 'Retirada',
    to_collect = 'A coletar',
    expired_collect = 'Coleta Expirada',
    collected = 'Coletada',
    expired = 'Expirada',
    pending = 'Pendente',
    finished = 'Finalizada',
    tampered = 'Violada'
}

export const getPublicStateName = (state:TransactionPublicStates): string => {

    switch(state){
        case TransactionPublicStates.to_pick: return 'A retirar';
        case TransactionPublicStates.picked: return 'Retirada';
        case TransactionPublicStates.to_collect: return 'A coletar';
        case TransactionPublicStates.collected: return 'Coletada';
        case TransactionPublicStates.expired_collect: 'Coleta Expirada';
        case TransactionPublicStates.expired: return 'Expirada';
        case TransactionPublicStates.pending: return 'Pendente';
        case TransactionPublicStates.finished: return 'Finalizada';
        case TransactionPublicStates.tampered: return 'Violado';
    }
}

export enum UserTransactionStates {
    cancelled = 'cancelled',
    to_pick = 'to_pick',
    picked = 'picked',
    expired = 'expired',
    door_left_open_on_delivery = 'door_left_open_on_delivery',
    tampered = 'tampered',
    waiting_collect = 'waiting_collect',
    error_open_door = 'error_open_to_pick',
    canceled = 'canceled',
    collected = 'collected',
    expired_collect = 'expired_collect'
}

export enum UserTransactionStatesLabels {
    cancelled = 'Cancelada',
    to_pick = 'A retirar',
    picked = 'Já retirou',
    expired = 'Expirada',
    to_collect = 'A Coletar',
    collected = 'Coletada',
    expired_collect = 'Coleta expirada'
}

export const appPendingPubStates = () => {
    return [
    TransactionPublicStates.expired,
    TransactionPublicStates.to_pick];
}

/**
 * 
 */
export interface ITransaction extends IBaseEntity {

    localId?: string;

    mode: TransactionMode|string;

    useThermalBox: boolean;
    deliveredByIfood: boolean;
    deliverdByCorreios: boolean;
    useHandiBox: boolean;
    useReservedBox: boolean;

    userId: string;
    userName?: string;
    userPhone?: string;

    isHandi?: boolean;
    receiveOnRegularBoxes?: boolean;
    whatsappSubscriber?: boolean;

    unitId: string;
    unitValues?: any;

    condoId?: string;
    condoName?: string;

    deliveredAt?: Date;    
    pickDate?: Date;

    modulockerSerialNumber: string;
    modulockerId?: string;
    modulockerLocation?: string;
    boxTag: number;
    boxSize: string|ModulockerBoxSize;

    code?: string;
    transactionState?: TransactionStates;
    transactionPubState?: TransactionPublicStates;
    expiredAt?: Date;
    credentials?: ITransactionCredentials[];
    steps?: ITransactionSteps[];

    //-- Dados de quem retirou
    pickMode?: TransactionPickMode;
    pickUserId?: string;
    pickUserName?: string;
    pickUserPhone?: string;

    pictureUrl?: string;

    currentTicket?: string;

    currentPassword?: string;

    cancellReason?: string;

    systemUserId?: string;

    callAndWaitStartAt?: Date;
    
    //--Dados de coleta
    collectUserId?: string;
    collectUserName?: string;
    collectUserPhone?: string;
    collectReason?: string;
}

/**
 * 
 */
export interface ITransactionSteps extends IBaseEntity {

    /**
     * transaction
     */
    transaction?: ITransaction;
    /**
     * estado atual
     */
    from: TransactionStates;
    /**
     * novo estado
     */
    to: TransactionStates;
    /**
     * usuário, quando ação executada manualmente
     */
    userId?: string;
    /**
     * descrição da atividade manual
     */
    message?: string;
    /**
     * 
     */
    transactionEvent?: ITransactionEvent;
    /**
     * 
     */
    backendEvent?: IBackendEvent;
}

/**
 * 
 */
export interface ITransactionCredentials extends IBaseEntity {
    /**
     * Transação
     */
    transaction?: ITransaction;
    /**
     * qrcode para retirada
     */
    qrCode: string;
    /**
     * senha de acesso
     */
    password: string;
}

export interface TamperedTransactionsReqInterface {
    condo: string;
    modulocker: string;
    state: TransactionStates;
}

export interface TamperedTransactionResInterface {
    total: number;
    boxes: {
        p: number;
        m: number;
        g: number;
        gg: number;
    }  
}
