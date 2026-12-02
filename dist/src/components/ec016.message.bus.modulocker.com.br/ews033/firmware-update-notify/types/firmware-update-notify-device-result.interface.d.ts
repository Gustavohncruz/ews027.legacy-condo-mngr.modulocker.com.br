import { FirmwareUpdateDeviceType } from './firmware-update-notify-request.interface';
export interface FirmwareUpdateNotifyAcceptedResult {
    accepted: true;
    idx: number;
    id: string;
    device: FirmwareUpdateDeviceType;
    version: string;
    filename: string;
    zipSha256: string;
}
export interface FirmwareUpdateNotifyAlreadyKnownResult {
    accepted: false;
    reason: 'already-known';
    device: FirmwareUpdateDeviceType;
    current: string;
    applied?: boolean;
}
export interface FirmwareUpdateNotifyDowngradeRejectedResult {
    reason: 'downgrade-not-allowed';
    device: FirmwareUpdateDeviceType;
    current: string;
    requested: string;
}
export interface FirmwareUpdateNotifyValidationErrorResult {
    errors: Array<{
        key: string;
        reason: string;
    }>;
}
export interface FirmwareUpdateNotifyPersistFailedResult {
    reason: 'persist-failed';
}
export type FirmwareUpdateNotifyDeviceResult = FirmwareUpdateNotifyAcceptedResult | FirmwareUpdateNotifyAlreadyKnownResult | FirmwareUpdateNotifyDowngradeRejectedResult | FirmwareUpdateNotifyValidationErrorResult | FirmwareUpdateNotifyPersistFailedResult;
