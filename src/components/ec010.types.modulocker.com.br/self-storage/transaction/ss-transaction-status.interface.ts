import { SSPaymentResultInterface } from "../payment/ss-payment-result.interface";
import { SSTransactionHWStates } from "./ss-transaction-states.enum";

export interface SSTransactionStatusReqInterface {

    localId: string;
    serialNumber: string;
}

/**
 * Resposta da consulta de estado de uma transacao.
 *
 * O equipamento consulta quando perde o link durante uma cobranca e nao recebe
 * o resultado do pagamento. O campo payment traz o mesmo formato entregue pelo
 * hook, entao o dispositivo reaproveita o caminho que ja usa para trata-lo.
 * Ausente enquanto nao existe desfecho: nesse caso a cobranca segue em aberto.
 */
export interface SSTransactionStatusInterface {

    localId: string;
    found: boolean;
    hasPayment: boolean;
    transactionState?: keyof typeof SSTransactionHWStates;
    payment?: SSPaymentResultInterface;
}
