import { MessageBusResponse } from "../../../message-bus-response.interface";
import { MlswArgusFrameReadResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-argus.interface";
export interface MlswArgusFrameReadResponse extends MessageBusResponse {
    payload?: MlswArgusFrameReadResultInterface;
}
