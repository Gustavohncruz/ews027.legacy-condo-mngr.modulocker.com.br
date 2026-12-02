import { BillingDetailInterface } from "../billing/billing-period-modulocker.interface";
import { ExtraBillingInterface } from "../billing/extra-billing.interface";
import { DaysSettingsModulockerInterface } from "../days-settings/days-settings-modulocker.interface";
export interface OperationModulockerInterface {
    id: string;
    name: string;
    hasPayment: boolean;
    gvOperationMode: GvOperationMode | string;
    showMultipleAskToFinish: boolean;
    daysSettings: DaysSettingsModulockerInterface[];
    hasExtraTax: boolean;
    maxConcurrentReservation: number;
    localName: string;
    mlLocalName: string;
    pixEnabled: boolean;
    creditCardEnabled: boolean;
    debitCardEnabled: boolean;
    reopenTimeWindow: number;
    admins: {
        id: string;
        user: string;
        password: string;
        token?: string;
    }[];
    sizesPrices: {
        P: BillingDetailInterface[];
        M: BillingDetailInterface[];
        G: BillingDetailInterface[];
        GG: BillingDetailInterface[];
        XG: BillingDetailInterface[];
    };
    sizesExtraTax?: {
        P: ExtraBillingInterface;
        M: ExtraBillingInterface;
        G: ExtraBillingInterface;
        GG: ExtraBillingInterface;
        XG: ExtraBillingInterface;
    };
}
export declare enum GvOperationMode {
    Binary = 0,
    MultipleDoorOpenings = 1
}
