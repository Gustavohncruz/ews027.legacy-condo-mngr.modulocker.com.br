import { MessageBusResponse } from '../../../message-bus-response.interface';
import { NotifyOtaDeviceResult } from './notify-ota-device-result.interface';

export interface NotifyOtaResponse extends MessageBusResponse {
    payload?: NotifyOtaDeviceResult;
}
