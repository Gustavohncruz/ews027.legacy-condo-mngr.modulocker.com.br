import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";

export interface TransactionInsertResponse {
    idTransactionLegacy: number;
    uuidTransaction: string;
}

export interface TransactionResponseInterface extends MessageBusResponse {
    payload?: TransactionInsertResponse;
}