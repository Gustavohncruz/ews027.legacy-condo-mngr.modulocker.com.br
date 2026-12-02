import { LanguageEnum } from "../../self-storage/transaction/language.enum";
export interface WppSSCollectedReqInterface {
    to: string;
    boxTag: string;
    dateTime: string;
    locationInfo: string;
    language?: LanguageEnum;
}
