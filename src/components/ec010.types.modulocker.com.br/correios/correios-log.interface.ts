import { CorreiosEventEnum } from "./correios-event-type.enum";

export interface CorreiosLogInterface {
    localId: string;
    carteiroId?: string;
    carteiroPsw?: string;
    condoManagerId?: string;
    eventType: CorreiosEventEnum;
    box?: number;
    size?: string;
    timestamp: Date;
    transactionId?: string;
    unitId?: string;
    condoId: string;
    condoName: string;
    modulockerId: string;
    modulockerSn: string;
    modulockerDescription: string;
}