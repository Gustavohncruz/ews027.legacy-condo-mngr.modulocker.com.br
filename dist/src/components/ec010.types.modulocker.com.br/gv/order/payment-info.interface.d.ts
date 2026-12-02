import { PaymentStateEnum } from "./order.interface";
import { IPagBankPixResult } from "./pix/pix.interface";
export interface IPaymentInfo {
    orderId: string;
    txId?: string;
    transactionId: string;
    status: PaymentStateEnum;
    ownerId: string;
    result?: IPagBankPixResult;
}
