/**
 * Interfaces TypeScript para os blobs do EasyVault
 * Correspondem aos protobuffers definidos em protobuffer/blobs/*.proto
 */

export interface IBaseBlob {
    pb?: Buffer;
}

export interface IMaintenanceAccessBlob extends IBaseBlob {
    user: string;
    phone: string;
    name: string;
}

export interface IOpenDoorBlob extends IBaseBlob {
    deliveryId: string;
    userId: string;
}

export interface IAdminEmergencyOpenBlob extends IBaseBlob {
    box: number;
    name: string;
    phone: string;
    reason: string;
}

export interface IAdminOpenBoxBlob extends IBaseBlob {
    admin: string;
    phone: string;
}

export interface IAdminCollectBlob extends IBaseBlob {
    deliveryId: string;
    adminId: string;
    phone: string;
    reason: string;
}

export interface IAdminAppendBlob extends IBaseBlob {
    deliveryId: string;
    adminId: string;
    phone: string;
    reason: string;
}

export interface IAdminBoxResolveBlob extends IBaseBlob {
    deliveryId: string;
    adminId: string;
}

export interface ICollectBlob extends IBaseBlob {
    deliveryId: string;
    adminId: string;
    phone: string;
    reason: string;
}

export interface ICorreiosProfileBlob extends IBaseBlob {
    usuario: number;
    profile: number;
}

export interface IAdminCorreiosBlob extends IBaseBlob {
    adminId: string;
}

/**
 * Valores do enum AlarmAction do alarm-command.proto
 */
export enum AlarmCommandAction {
    STATUS = 1,
    REARM = 2,
    DISABLE = 3,
    INHIBIT_SIREN = 4,
}

export interface IAlarmCommandBlob extends IBaseBlob {
    adminId: string;
    name: string;
    action: AlarmCommandAction;
    minutes: number;
}

/**
 * Retirada de encomenda vencida com extensão do prazo (pickup-extended.proto).
 * Vale como QR de retirada; só na primeira apresentação o device estende o
 * expiresAt em extensionMinutes.
 */
export interface IPickupExtendedBlob extends IBaseBlob {
    deliveryId: string;
    userId: string;
    adminId: string;
    extensionMinutes: number;
}

/** Créditos fixos do QR de retirada com extensão. */
export const PICKUP_EXTENDED_CREDITS = 100;

/** Tamanho máximo do nome da pessoa externa no QR de inspeção. */
export const INSPECTION_GUEST_NAME_MAX_LENGTH = 16;

/**
 * Pessoa externa (fora do cadastro de usuários) que vai inspecionar.
 */
export interface IInspectionGuest {
    phone: string;
    name: string;
}

/**
 * Abertura de boxes vazios para inspeção (inspection-open.proto).
 * Exatamente um destinatário: userId (usuário do ews002) ou guest.
 */
export interface IInspectionOpenBlob extends IBaseBlob {
    adminId: string;
    tags: number[];
    userId?: string;
    guest?: IInspectionGuest;
}

/**
 * Union type de todos os tipos de blobs
 */
export type EasyVaultBlob =
    | IMaintenanceAccessBlob
    | IOpenDoorBlob
    | IAdminEmergencyOpenBlob
    | IAdminOpenBoxBlob
    | IAdminCollectBlob
    | IAdminAppendBlob
    | IAdminBoxResolveBlob
    | ICollectBlob
    | ICorreiosProfileBlob
    | IAdminCorreiosBlob
    | IAlarmCommandBlob
    | IPickupExtendedBlob
    | IInspectionOpenBlob;
