import { ModulockerBoxSize } from './../modulocker/modulocker-box.interface';
import { TransactionStates } from './transaction.interface';

export enum TransactionSignalEvents {    
    created = 0,
    createdAndDoorLeftOpen = 1,
    pickedAndDoorClosed = 2,
    pickedAndDoorLeftOpen = 3,
    errorOnDoorOpenPick = 4,
    expiredOnPick = 5,
    doorClosedAfterLeftOpenOnPickup = 6,
    doorClosedAfterLeftOpenOnDelivery = 7,
    tampered = 8,
    ackToStart = 9,
    doorRemainsOpenedOnPickup = 10,    
    successOnCancelTransaction = 11,
    errorOnCancelTransaction = 12,    
    sucessOnResolveOpenedBoxTransaction = 13,
    errorOnResolveOpenedBoxTransaction = 14,    
    sucessOnRenewTransaction = 15,
    errorOnRenewTransaction = 16,
    errorOnDoorOpenOnDelivery = 17,
    canceledByCarteiro = 18,
    canceldByCondoManager = 19
}

export enum TransactionMode {
    resident = 'resident',
    unit = 'unit',
    correiosUnit = 'correiosUnit'
}

export enum TransactionLabelsMode {
    resident = 'Por Nome',
    unit = 'Por Complemento',
    correiosUnit = 'Correios'
}

export enum TransactionAttributes {
    thermalBox= 'thermalBox',
    ifood='ifood',
    correios='correios',    
    isHandi='isHandi',
    reservedBox='reservedBox'
}

export interface ITransactionEvent {
    id?: string; 
    
    localId: string;
    
    mode: TransactionMode;
    
    attributes: TransactionAttributes[];
    
    event?: TransactionSignalEvents;    
    
    at: Date;

    residentId?: string;
    
    userId?: string;
    
    unitId?: string;
    
    adminId?: string;
    
    box: number;
    
    boxSize: ModulockerBoxSize;
    
    password?: string;
    
    qrcode?: string;

    serialNumber?: string;

    carteiroId?: string;

    condoManagerId?: string;

    args?: any;
}

export interface TrUserResultInterface {
    residentId?: string;
    name: string;
    phone: string;
    password: string;
}

export interface ITransactionResult {
    localId: string;
    id: string;
    code: string;
    state: TransactionStates;
    password?: string;
    users?: TrUserResultInterface[]
    expiresAt: Date;
    currentToken: string;
}

export interface ITransactionRequestInfo {
    transactionId: string;
    userId?: string;
    unitId?: string;
    modulockerSN?: string;
    adminId?: string;
}

export enum TransactionRpcResult {
    success = 0,
    genericError = 1,
    invalidUser = 2,
    invalidUnit = 3,
    invalidSerialNumber = 4,
    invalidModulockerSettings = 5,
    previousCreated = 6,
    invalidSignalForState = 7,
    invalidBackEndEventForState = 8,
    previousCreatedWithDifferentBox = 9,
    exception = 10,
    waitingAckToContinue = 11,
};

export interface ITransactionRpcEnvelope {
    status: TransactionRpcResult|string;
    message: string;
    payload: ITransactionResult;
    serialNumber: string;
}