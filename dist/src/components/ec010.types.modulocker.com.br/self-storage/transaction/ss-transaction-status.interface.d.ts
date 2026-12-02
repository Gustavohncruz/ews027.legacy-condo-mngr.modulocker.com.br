import { SSPaymentResultInterface } from "../payment/ss-payment-result.interface";
import { SSTransactionHWStates } from "./ss-transaction-states.enum";
export interface SSTransactionStatusReqInterface {
    localId: string;
    serialNumber: string;
}
export interface SSTransactionStatusInterface {
    localId: string;
    found: boolean;
    hasPayment: boolean;
    transactionState?: keyof typeof SSTransactionHWStates;
    payment?: SSPaymentResultInterface;
}
