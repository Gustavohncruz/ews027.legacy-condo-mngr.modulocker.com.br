import { LanguageEnum } from "../../self-storage/transaction/language.enum";
export interface WppSSOpenDoorReqInterface {
    to: string;
    boxTag: string;
    locationInfo: string;
    language?: LanguageEnum;
}
