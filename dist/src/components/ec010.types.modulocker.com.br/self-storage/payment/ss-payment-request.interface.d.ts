import { PaymentType } from "../../payment-service/checkout/checkout-request.interface";
export interface SSPaymentReqInterface {
    price: number;
    type: PaymentType;
}
