import { SSTransactionStates } from "../transaction/ss-transaction-states.enum";
import { SSTransactionStep } from "./ss-transaction-steps.enum";

export interface SSTransactionStepInterface {
    serialNumber: string;
    createdAt: Date;
    payload: any;
    rentId: string;
    rentState: SSTransactionStates;
    step: SSTransactionStep;
}

export interface SSTransactionNewPeriorStepInterface {
    billingId: string;
    extraValue: number;

}