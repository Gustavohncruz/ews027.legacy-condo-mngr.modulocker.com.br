import { DeliveryBoxState, DeliveryFsmState, DeliveryLifeCycle, DeliveryMode, DeliveryStep } from "../delivery/delivery-types";
import { TransactionStatusLegacy } from "../../ews027/delphi/transaction/types/transaction-types";
import { LegacyTransactionLogInterface } from "../../ews027/legacy-import/legacy-delivery-page.interface";
export interface LegacyCondoDeliveryResidentInterface {
    userId: string;
    code?: string;
    name?: string;
    phone?: string;
}
export interface LegacyCondoDeliveryStepInterface {
    order: number;
    step: DeliveryStep;
    at: string;
    args?: Record<string, any>;
}
export interface LegacyCondoDeliveryLegacyTrailInterface {
    idTransacao?: number;
    stTransacao?: TransactionStatusLegacy | number;
    validityMinutes?: number;
    dhFim?: string;
    deliveryMode?: number;
    logs?: LegacyTransactionLogInterface[];
}
export interface LegacyCondoDeliveryImportRequestInterface {
    id: string;
    mlSn: string;
    condoId: string;
    condoDescription?: string;
    mlDescription?: string;
    unitId?: string;
    unitKinds?: {
        key: string;
        value: string;
    }[];
    tag: number;
    size: string;
    mode: DeliveryMode;
    createdAt: string;
    expiresAt?: string;
    transactionState?: DeliveryLifeCycle;
    fsmState?: DeliveryFsmState;
    boxState?: DeliveryBoxState;
    residents?: LegacyCondoDeliveryResidentInterface[];
    steps?: LegacyCondoDeliveryStepInterface[];
    legacy?: LegacyCondoDeliveryLegacyTrailInterface;
}
