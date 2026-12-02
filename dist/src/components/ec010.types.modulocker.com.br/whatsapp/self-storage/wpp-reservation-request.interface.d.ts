import { LanguageEnum } from "../../self-storage/transaction/language.enum";
export interface WppSSReservationReqInterface {
    locationDescription: string;
    modulockerDescription: string;
    businessHours: string;
    expiresAt: string;
    password: string;
    box: string;
    code: string;
    to: string;
    hasPayment: boolean;
    language?: LanguageEnum;
}
