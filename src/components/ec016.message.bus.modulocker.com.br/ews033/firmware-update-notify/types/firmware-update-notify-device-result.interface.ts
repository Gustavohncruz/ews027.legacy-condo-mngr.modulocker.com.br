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
    /**
     * A versao em `current` ja' foi de fato gravada no device?
     *
     * `already-known` significa que o device ja' tem o REGISTRO daquela versao —
     * inclusive um pendente que ainda esta' em retentativa e nunca gravou nada.
     * Quem trata a resposta como "aplicado" marca a campanha como concluida e
     * tira o alvo do alcance de um reenvio.
     *
     * Opcional porque device de versao anterior nao envia o campo; ausencia
     * mantem o comportamento historico.
     */
    applied?: boolean;
}

export interface FirmwareUpdateNotifyDowngradeRejectedResult {
    reason: 'downgrade-not-allowed';
    device: FirmwareUpdateDeviceType;
    current: string;
    requested: string;
}

export interface FirmwareUpdateNotifyValidationErrorResult {
    errors: Array<{ key: string; reason: string }>;
}

export interface FirmwareUpdateNotifyPersistFailedResult {
    reason: 'persist-failed';
}

export type FirmwareUpdateNotifyDeviceResult =
    | FirmwareUpdateNotifyAcceptedResult
    | FirmwareUpdateNotifyAlreadyKnownResult
    | FirmwareUpdateNotifyDowngradeRejectedResult
    | FirmwareUpdateNotifyValidationErrorResult
    | FirmwareUpdateNotifyPersistFailedResult;
