import { MlswDocType } from "./mlsw-rent.interface";
import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";

/**
 * Settings locais do MLSW — CONTRATO_MLSW §8.
 */

/** §8.1 — graváveis por `mlsw-settings-write` (21 chaves) */
export interface MlswWritableSettingsInterface {
    localDescription?: string;
    backgroundUrl?: string;
    documentType?: MlswDocType;
    /** Quantos dígitos a tela pede como documento */
    documentDigits?: number;
    /** O texto que a tela mostra ao pedir o documento */
    documentName?: string;
    /** Quantos dígitos tem a senha do usuário */
    passwordDigits?: number;
    /** Liga o script que valida o documento na reserva */
    documentValidatorEnabled?: boolean;
    /** JavaScript com `validate(input, ctx)` devolvendo `true` ou `false` */
    documentValidatorScript?: string;
    adminPassword?: string;
    factoryPassword?: string;
    enableBluetooth?: boolean;
    btModuleName?: string;
    btModuleAddress?: string;
    btModuleClass?: number;
    useMinCamResolution?: boolean;
    useOpenVPN?: boolean;
    dynamicIP?: boolean;
    offlineDelivery?: boolean;
    configHotels?: boolean;
    userPreRentMessage?: string;
    /** milissegundos */
    userPreRentExitInterval?: number;
}

/**
 * §8.2 — protegidas: somente leitura por procedure, escritas apenas pelo
 * download do draft-settings. `brokerPassword` vem `"***"` quando definida e
 * `null` quando vazia; o valor em claro nunca sai do equipamento (§8.3).
 */
export interface MlswProtectedSettingsInterface {
    serialNumber?: string;
    brokerUrl?: string;
    brokerPassword?: string | null;
    brokerPort?: number;
    brokerUseSSL?: boolean;
}

export type MlswSettingsInterface = MlswWritableSettingsInterface & MlswProtectedSettingsInterface;

/** `keys` ausente devolve o catálogo inteiro */
export interface MlswSettingsReadRequestInterface extends MlswProcedureRequestInterface {
    keys?: string[];
}

export interface MlswSettingsReadResultInterface {
    settings: MlswSettingsInterface;
}

export interface MlswSettingsWriteRequestInterface extends MlswProcedureRequestInterface {
    settings: MlswWritableSettingsInterface;
}

/** Chave protegida ou fora do catálogo → 400, e nada é gravado (§2.5) */
export type MlswSettingsRejectReason = 'protected' | 'unknown';

export interface MlswSettingsRejectedKeyInterface {
    key: string;
    reason: MlswSettingsRejectReason;
}

export interface MlswSettingsWriteResultInterface {
    written: string[];
    rejected: MlswSettingsRejectedKeyInterface[];
}
