import { MessageBusResponse } from '../../../message-bus-response.interface';
import { DeliveryCancelDeviceResult } from './delivery-cancel-device-result.interface';

export interface DeliveryCancelResponse extends MessageBusResponse {
    payload?: DeliveryCancelDeviceResult;
}
