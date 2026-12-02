import { MessageBusResponse } from '../../../message-bus-response.interface';
import { FirmwareUpdateNotifyDeviceResult } from './firmware-update-notify-device-result.interface';

export interface FirmwareUpdateNotifyResponse extends MessageBusResponse {
    payload?: FirmwareUpdateNotifyDeviceResult;
}
