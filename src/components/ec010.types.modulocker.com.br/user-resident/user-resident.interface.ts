import { ResidentEnrollProcessedEnum } from "./user-resident-processed.enum";

/**
 * @description Interface com os dados do request para
 * iniciar um procedimento de registro de usuário
 */
export interface IResidentEnrollStart {
    id?: string;
    qrcode?: string;
    code?: string;
    phone: string;
    expiresAt?: Date;
    userId?: string;
    checked?: boolean;
}

/**
 * @description Interface com os dados que são armazenados
 * no Redis
 */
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

/**
 * @description Interface com os dados que são enviados
 * para confirmar o token
 */
export interface IResidentEnrollToken {
    id?: string;
    token: string;
}

/**
 * @description interface com os dados para finalizar
 * o cadastro do usuário
 */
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

