import { SumupCardType } from "src/components/ec010.types.modulocker.com.br/payment-service/checkout/sumup-card.enum";
import { EfipayPixStatus } from "../efipay/efipay-pix-status.enum";

export enum PaymentType {
    Pix = 0,
    Debit = 1,
    Credit = 2,
}

export const PaymentTypeLabels: Record<PaymentType, string> = {
    [PaymentType.Pix]: 'PIX',
    [PaymentType.Debit]: 'Cartão de Débito',
    [PaymentType.Credit]: 'Cartão de Crédito'
};

export enum CheckoutStatus {
    WaitingPayment = 0,
    PaymentReceived = 1,
    FailedToRequestPayment = 2,
    FailedToReceive = 3,
    WaitingDevolving = 4,
    Devolved = 5
}

export const CheckoutStatusLabels: Record<CheckoutStatus, string> = {
    [CheckoutStatus.WaitingPayment]: 'Aguardando Pagamento',
    [CheckoutStatus.PaymentReceived]: 'Pagamento Recebido',
    [CheckoutStatus.FailedToRequestPayment]: 'Falha ao Solicitar Pagamento',
    [CheckoutStatus.FailedToReceive]: 'Pagamento não Recebido',
    [CheckoutStatus.WaitingDevolving]: 'Processando Estorno',
    [CheckoutStatus.Devolved]: 'Devolvido'
};

export enum CheckoutPublicStatus {
    WaitingPayment = 0,
    PaymentReceived = 1,
    FailedToReceive = 3,
    WaitingDevolving = 4,
    Devolved = 5
}

export const CheckoutStatusPublicLabels: Record<CheckoutStatus, string> = {
    [CheckoutStatus.WaitingPayment]: 'Aguardando Pagamento',
    [CheckoutStatus.PaymentReceived]: 'Pagamento Recebido',
    [CheckoutStatus.FailedToRequestPayment]: 'Falha ao Solicitar Pagamento',
    [CheckoutStatus.FailedToReceive]: 'Pagamento não Recebido',
    [CheckoutStatus.WaitingDevolving]: 'Processando Estorno',
    [CheckoutStatus.Devolved]: 'Devolvido'
};

export interface CheckoutRequestInterface {

    amount: number;
    ownerId: string;
    
    transactionId: string;
    transactionCode: string;

    local?: string;
    localId?: string;

    modulocker: string;
    modulockerSn: string;
    modulockerId: string;

    useElginPayment: boolean;

    purpose?: PayOrderPurpose;
    
    paymentType: PaymentType;

    paymentStatus?: CheckoutStatus;
}

export enum PayOrderPurpose {
    Location = 0,
    ExtraTax = 1,
}

export enum PurposeLabel {
    Location = 'Locação',
    ExtraTax = 'Tarifa Adicional'
}