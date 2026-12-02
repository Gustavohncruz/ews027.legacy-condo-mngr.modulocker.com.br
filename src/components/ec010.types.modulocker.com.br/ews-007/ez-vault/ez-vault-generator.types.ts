import { AlarmCommandAction, EasyVaultBlob, IInspectionGuest } from "src/components/ec010.types.modulocker.com.br/ews-007/ez-vault/blobs/blob-interfaces";

export interface IEzVaultGenerated {
    id: string;
    ticket: string;
    serialNumber: string;
    expiresAt: Date;
    password: string;
}

export interface IEzVaultLegacyPickupExtendedGenerate {
    serialNumber: string;
    userId: number;
    transactionHash: string;
    extensionMinutes: number;
}

export interface IEzVaultLegacyGenerated {
    ticket: string;
}

export interface ICreateTicketParams {
    device: any; // DeviceSecretModel
    blob: EasyVaultBlob;
    type: number;
    expiresAt: Date;
    credits: number;
}

export interface ICreateTicketResult {
    id: string;
    ticket: string;
    password: string;
}

export interface IEzVaultDecode {
    serialNumber: string;
    ticket: string;
}

export interface IEzVaultMaintenanceGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    user: string;
    phone: string;
    name: string;
}

export interface IEzVaultOpenBoxGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    deliveryId: string;
    userId: string;
}

export interface IEzVaultAdminEmergencyOpenGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    box: number;
    name: string;
    phone: string;
    reason: string;
}

export interface IEzVaultAdminOpenBoxGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    admin: string;
    phone: string;
}

export interface IEzVaultAdminCollectGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    deliveryId: string;
    adminId: string;
    phone: string;
    reason: string;
}

export interface IEzVaultAdminAppendGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    deliveryId: string;
    adminId: string;
    phone: string;
    reason: string;
}

export interface IEzVaultAdminBoxResolveGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    deliveryId: string;
    adminId: string;
}

export interface IEzVaultCollectGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    deliveryId: string;
    adminId: string;
    phone: string;
    reason: string;
}

export interface IEzVaultCorreiosProfileGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    usuario: number;
    profile: number;
}

export interface IEzVaultAdminCorreiosGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    adminId: string;
}

export interface IEzVaultAlarmCommandGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    adminId: string;
    name: string;
    action: AlarmCommandAction;
    /** obrigatorio em DISABLE e INHIBIT_SIREN; ausente em STATUS e REARM */
    minutes?: number;
}

export interface IEzVaultPickupExtendedGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    deliveryId: string;
    userId: string;
    adminId: string;
    extensionMinutes: number;
}

export interface IEzVaultInspectionOpenGenerate {
    expiresIntervalHours: number;
    serialNumber: string;
    credits: number;
    adminId: string;
    tags: number[];
    /** usuário do ews002; exclusivo com guest */
    userId?: string;
    /** pessoa externa; exclusivo com userId */
    guest?: IInspectionGuest;
}

export interface IEzVaultDecoded {
    header: string;
    version: number;
    evcode: string;
    device: string;
    expires: Date;
    credits: number;
    type: number;
    blob: {
        user?: string | number;
        phone?: string;
        name?: string;
        hash?: string;
        box?: number;
    };
    foundedTicket: any;
}