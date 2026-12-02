import { PaymentType } from './../checkout/checkout-request.interface';
export interface StoneDataInterface {
    amount: number;
    authorizationCode: string;
    cardBrand: string;
    cardholderName: string;
    clientVia: string;
    installments: number;
    maskedCardNumber: string;
    merchantVia: string;
    messageDisplay: string;
    success: boolean;
    transactionDateTime: string;
    paymentId?: string;
}

export interface StoneCheckoutInterface {
    paymentType?: string;
    isExtension?: boolean;
    paymentId: string;
    providerResult: StoneDataInterface;
    timestamp: Date;
}