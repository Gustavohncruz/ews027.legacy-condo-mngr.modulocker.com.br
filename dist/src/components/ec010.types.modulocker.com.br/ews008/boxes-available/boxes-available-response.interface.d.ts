import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { IBoxesInfoList } from "./boxes-available.interface";
export interface IBoxesAvailableCacheGetResponse extends MessageBusResponse {
    payload?: IBoxesInfoList;
}
