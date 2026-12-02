import { MessageBusResponse } from '../../../message-bus-response.interface';
import { DeliveryRenewDeviceResult } from './delivery-renew-device-result.interface';

export interface DeliveryRenewResponse extends MessageBusResponse {
    payload?: DeliveryRenewDeviceResult;
}
