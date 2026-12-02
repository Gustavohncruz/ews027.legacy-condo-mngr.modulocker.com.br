import { PaymentType } from "../../payment-service/checkout/checkout-request.interface";
import { ModulockerBoxSize } from "../../modulocker/modulocker-box.interface";
import { GvOperationMode } from "../operation/operation-moduloker.interface";
import { LanguageEnum } from "./language.enum";
import { StoneDataInterface } from "../../payment-service/stone/stone-data.interface";

export enum SSTransactionSignal {    
    Create = 0,
    ExtraTax = 1
}

export interface SSTransactionReqInterface {
    
    localId: string;
    event: SSTransactionSignal | string;
    boxTag: number;
    boxSize: ModulockerBoxSize | string;
    mode: GvOperationMode;
    billingId: string;
    extraBillingId: string;
    hasPayment: boolean;
    at: Date;
    expiresAt: Date;
    userPhone: string;
    price?: number;
    type?: PaymentType | string;

    language: LanguageEnum;

    // Preenchido pelo ews005
    serialNumber: string;
    tefData?: StoneDataInterface;
}

export interface SSTransactionNewPeriodReqInterface {
    
    localId: string;
    billingId: string;
    at: Date;
    price: number;
    type: PaymentType | string;

    // Preenchido pelo ews005
    serialNumber: string;
}

export interface SSTransactionExtraTaxReqInterface {
    
    localId: string;
    at: Date;
    interval: number;
    price?: number;
    type?: PaymentType | string;

    // Preenchido pelo ews005
    serialNumber: string;
}