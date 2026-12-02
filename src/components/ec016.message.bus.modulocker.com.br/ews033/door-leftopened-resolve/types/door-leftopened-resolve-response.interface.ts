import { MessageBusResponse } from '../../../message-bus-response.interface';
import { DoorLeftOpenedResolveDeviceResult } from './door-leftopened-resolve-device-result.interface';

export interface DoorLeftOpenedResolveResponse extends MessageBusResponse {
    payload?: DoorLeftOpenedResolveDeviceResult;
}
