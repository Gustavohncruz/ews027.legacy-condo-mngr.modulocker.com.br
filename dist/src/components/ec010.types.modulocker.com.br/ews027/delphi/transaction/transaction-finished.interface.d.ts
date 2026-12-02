import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
export interface TransactionIsFinishedRequestInterface {
    transactionId: string;
}
export interface TransactionIsFinishedResponseInterface {
    isFinished: boolean;
}
export interface TransactionIsFinishedBusResponseInterface extends MessageBusResponse {
    payload?: TransactionIsFinishedResponseInterface;
}
