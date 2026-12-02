import { CorreiosEventEnum } from "./correios-event-type.enum";
export interface CorreiosEventInterface {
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
}
