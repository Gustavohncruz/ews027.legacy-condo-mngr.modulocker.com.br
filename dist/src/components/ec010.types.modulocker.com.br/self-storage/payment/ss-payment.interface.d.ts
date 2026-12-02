import { PaymentType } from "../../payment-service/checkout/checkout-request.interface";
export interface SSPaymentInterface {
    id: string;
    transacrtionLocalId: string;
    price: number;
    type: PaymentType;
    expiresAt: Date;
    pixQrCode?: string;
}
