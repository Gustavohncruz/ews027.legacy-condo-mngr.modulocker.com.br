import { IBaseEntity } from "src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity";
import { ModulockerBoxSize } from "src/components/ec010.types.modulocker.com.br/modulocker/modulocker-box.interface";
import { ITransactionEvent, TransactionMode } from "src/components/ec010.types.modulocker.com.br/transactions/ml-transaction-event.interface";
import { IBackendEvent } from "./backendEvents.interface";
export declare enum TransactionPickMode {
    admin = 0,
    resident = 1
}
export declare enum TransactionStates {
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
    SendActionCanceling = 17,
    WaitingActionReplyForCanceling = 18,
    ErrorOnCanceling = 19,
    WaitingAckForCanceling = 20,
    SendActionResolveDoor = 21,
    WaitingActionReplyForResolveDoor = 22,
    ErrorOnActionResolveDoor = 23,
    WaitingAckForDoorResolve = 24,
    SendActionResolveTransaction = 25,
    WaitingActionReplyForResolveTransaction = 26,
    ErrorOnActionReplyResolveTransaction = 27,
    WaitingAckForResolveTransaction = 28,
    SendActionToRenewTransaction = 29,
    WaitingActionReplyForRenewTransaction = 30,
    ErrorOnRenewTransaction = 31,
    WaitingAckForRenewTransaction = 32,
    WaitingCollect = 33,
    ErrorOnCreateCollect = 34,
    SendActionToCollect = 35,
    WaitingActionReplyForCollection = 36,
    ErrorOnSendCollect = 37,
    WaitingAckForCollect = 38,
    FinishedCollected = 39,
    ExpiredCollect = 40,
    CorreiosCanceledByCarteiro = 41,
    CorreiosCanceledByCondoManager = 42
}
export declare const ActiveTransactionStates: TransactionStates[];
export declare const TransactionFinalStates: TransactionStates[];
export declare const TransactionPendingOperations: TransactionStates[];
export declare enum TransactionStatesLabels {
    BeginCreated = "Iniciando transa\u00E7\u00E3o",
    JustCreated = "Transa\u00E7\u00E3o criada",
    WaitingDoorCloseOnDelivery = "Aguardando fechamento da porta",
    WaitingNotifyResident = "Notificando destinat\u00E1rio",
    ErrorOnNotifyResident = "Erro ao notificar destinat\u00E1rio",
    WaitingPickup = "A retirar",
    TamperdonWaitingPickup = "Violado",
    NotifyExpired = "Notifica\u00E7\u00E3o expirada",
    ExpiredOnPickup = "Prazo de retirada expirado",
    ErrorOnDoorOpenOnPickup = "Erro ao abrir a porta na retirada",
    Picked = "Retirado",
    DoorLeftOpenOnPickup = "Porta aberta ap\u00F3s a retirada",
    FinishedPickedByAdmin = "Retirado pelo admin",
    FinishedPickedByResident = "Retirado pelo destinat\u00E1rio",
    FinishedForced = "Cancelada",
    SendActionCanceling = "Enviando cancelamento (1)",
    WaitingActionReplyForCanceling = "Enviando cancelamento (2)",
    ErrorOnCanceling = "Erro ao cancelar",
    WaitingAckForCanceling = "Enviando cancelamento (3)",
    SendActionResolveDoor = "Enviando resolu\u00E7\u00E3o da porta (1)",
    WaitingActionReplyForResolveDoor = "Enviando resolu\u00E7\u00E3o da porta (2)",
    ErrorOnActionResolveDoor = "Erro ao resolver a porta",
    WaitingAckForDoorResolve = "Enviando resolu\u00E7\u00E3o da porta (3)",
    SendActionResolveTransaction = "Enviando resolu\u00E7\u00E3o da transa\u00E7\u00E3o (1)",
    WaitingActionReplyForResolveTransaction = "Enviando a resolu\u00E7\u00E3o da transa\u00E7\u00E3o (2)",
    ErrorOnActionReplyResolveTransaction = "Erro ao resolver a transa\u00E7\u00E3o",
    WaitingAckForResolveTransaction = "Enviando a resolu\u00E7\u00E3o da transa\u00E7\u00E3o (3)",
    SendActionToRenewTransaction = "Enviando renova\u00E7\u00E3o (1)",
    WaitingActionReplyForRenewTransaction = "Enviando a renova\u00E7\u00E3o (2)",
    ErrorOnRenewTransaction = "Erro ao renovar",
    WaitingAckForRenewTransaction = "Enviando a renova\u00E7\u00E3o (3)",
    WaitingCollect = "A coletar",
    ErrorOnCreateCollect = "Erro ao criar coleta",
    SendActionToCollect = "Enviando coleta (1)",
    WaitingActionReplyForCollection = "Enviando coleta (2)",
    ErrorOnSendCollect = "Erro ao criar coleta",
    WaitingAckForCollect = "Enviando coleta (3)",
    FinishedCollected = "Coletado",
    ExpiredCollect = "Coleta expirada",
    CorreiosCanceledByCarteiro = "Cancelada pelo Carteiro",
    CorreiosCanceledByCondoManager = "Cancelada pelo S\u00EDndico"
}
export declare enum TransactionPublicStatesRaw {
    to_pick = "to_pick",
    picked = "picked",
    to_collect = "to_collect",
    expired_collect = "expired_collect",
    collected = "collected",
    expired = "expired",
    pending = "pending",
    finished = "finished",
    tampered = "tampered"
}
export declare enum TransactionPublicStates {
    to_pick = "A retirar",
    picked = "Retirada",
    to_collect = "A coletar",
    expired_collect = "Coleta Expirada",
    collected = "Coletada",
    expired = "Expirada",
    pending = "Pendente",
    finished = "Finalizada",
    tampered = "Violada"
}
export declare const getPublicStateName: (state: TransactionPublicStates) => string;
export declare enum UserTransactionStates {
    cancelled = "cancelled",
    to_pick = "to_pick",
    picked = "picked",
    expired = "expired",
    door_left_open_on_delivery = "door_left_open_on_delivery",
    tampered = "tampered",
    waiting_collect = "waiting_collect",
    error_open_door = "error_open_to_pick",
    canceled = "canceled",
    collected = "collected",
    expired_collect = "expired_collect"
}
export declare enum UserTransactionStatesLabels {
    cancelled = "Cancelada",
    to_pick = "A retirar",
    picked = "J\u00E1 retirou",
    expired = "Expirada",
    to_collect = "A Coletar",
    collected = "Coletada",
    expired_collect = "Coleta expirada"
}
export declare const appPendingPubStates: () => TransactionPublicStates[];
export interface ITransaction extends IBaseEntity {
    localId?: string;
    mode: TransactionMode | string;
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
    boxSize: string | ModulockerBoxSize;
    code?: string;
    transactionState?: TransactionStates;
    transactionPubState?: TransactionPublicStates;
    expiredAt?: Date;
    credentials?: ITransactionCredentials[];
    steps?: ITransactionSteps[];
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
    collectUserId?: string;
    collectUserName?: string;
    collectUserPhone?: string;
    collectReason?: string;
}
export interface ITransactionSteps extends IBaseEntity {
    transaction?: ITransaction;
    from: TransactionStates;
    to: TransactionStates;
    userId?: string;
    message?: string;
    transactionEvent?: ITransactionEvent;
    backendEvent?: IBackendEvent;
}
export interface ITransactionCredentials extends IBaseEntity {
    transaction?: ITransaction;
    qrCode: string;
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
    };
}
