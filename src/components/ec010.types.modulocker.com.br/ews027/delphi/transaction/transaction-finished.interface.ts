import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";

/**
 * Requisição para consultar se a transação está finalizada.
 */
export interface TransactionIsFinishedRequestInterface {
    /** Equivalente ao uuid da transação */
    transactionId: string;
}

/**
 * Resposta da consulta indicando se a transação está finalizada.
 */
export interface TransactionIsFinishedResponseInterface {
    isFinished: boolean;
}

/**
 * Envelope MessageBus da resposta de consulta.
 */
export interface TransactionIsFinishedBusResponseInterface extends MessageBusResponse {
    payload?: TransactionIsFinishedResponseInterface;
}
