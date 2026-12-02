import { ResidentEnrollProcessedEnum } from "./user-resident-processed.enum";
export interface IResidentEnrollStart {
    id?: string;
    qrcode?: string;
    code?: string;
    phone: string;
    expiresAt?: Date;
    userId?: string;
    checked?: boolean;
}
export interface IResidentEnrollData {
    id?: string;
    phone: string;
    token: string;
    ack: boolean;
    expiresAt: Date;
    condoId: string;
    condoName: string;
    unitId?: string;
    selfApprove: boolean;
    createdAt: Date;
    data?: IResidentEnrollFinish;
}
export interface IResidentEnrollToken {
    id?: string;
    token: string;
}
export interface IResidentEnrollFinish {
    id?: string;
    phone?: string;
    name?: string;
    complements: IComplements[];
    isHandi: boolean;
    receiveOnRegularBox: boolean;
    whatsappSubscriber: boolean;
    approveUntil?: Date;
    firebaseToken: string;
}
export interface IComplements {
    order: number;
    kind: string;
    value: string;
}
export interface IResidentEnrollProcessed {
    id: string;
    status: ResidentEnrollProcessedEnum;
    userId?: string;
    phone?: string;
}
