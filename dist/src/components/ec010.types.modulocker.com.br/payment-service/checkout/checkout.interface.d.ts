import { CheckoutStatus, PaymentType, PayOrderPurpose } from "src/components/ec010.types.modulocker.com.br/payment-service/checkout/checkout-request.interface";
import { EfipayCheckoutInterface } from "../efipay/efipay-checkout.interface";
import { ElginCheckoutInterface } from "../elgin/elgin-checkout.interface";
export interface CheckoutInterface {
    id?: string;
    ownerId: string;
    amount: number;
    expiresAt: Date;
    transactionId: string;
    transactionCode: string;
    cpf?: string;
    localId?: string;
    local?: string;
    modulocker: string;
    modulockerId: string;
    purpose: PayOrderPurpose;
    paymentType: PaymentType | string;
    paymentStatus?: CheckoutStatus | string;
    paidAt?: Date;
    devolvedByName?: string;
    devolvedByPhone?: string;
    devolvedAt?: Date;
    canRefund?: boolean;
    sumupCheckout?: any;
    efipayCheckout?: EfipayCheckoutInterface;
    elginCheckout?: ElginCheckoutInterface;
}
