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
export declare enum AlarmCommandAction {
    STATUS = 1,
    REARM = 2,
    DISABLE = 3,
    INHIBIT_SIREN = 4
}
export interface IAlarmCommandBlob extends IBaseBlob {
    adminId: string;
    name: string;
    action: AlarmCommandAction;
    minutes: number;
}
export interface IPickupExtendedBlob extends IBaseBlob {
    deliveryId: string;
    userId: string;
    adminId: string;
    extensionMinutes: number;
}
export declare const PICKUP_EXTENDED_CREDITS = 100;
export declare const INSPECTION_GUEST_NAME_MAX_LENGTH = 16;
export interface IInspectionGuest {
    phone: string;
    name: string;
}
export interface IInspectionOpenBlob extends IBaseBlob {
    adminId: string;
    tags: number[];
    userId?: string;
    guest?: IInspectionGuest;
}
export type EasyVaultBlob = IMaintenanceAccessBlob | IOpenDoorBlob | IAdminEmergencyOpenBlob | IAdminOpenBoxBlob | IAdminCollectBlob | IAdminAppendBlob | IAdminBoxResolveBlob | ICollectBlob | ICorreiosProfileBlob | IAdminCorreiosBlob | IAlarmCommandBlob | IPickupExtendedBlob | IInspectionOpenBlob;
