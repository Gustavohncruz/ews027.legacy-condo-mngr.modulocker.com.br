/**
 * Catálogo fechado dos eventos do MLSW — CONTRATO_MLSW §5 (35 tipos).
 *
 * A grafia segue o vocabulário do condo-evo onde existe equivalente; os tipos
 * sem equivalente estão marcados abaixo.
 */
export enum MlswEventType {

    // §5.1 Hardware — bridges, drivers e portas
    BRIDGE_ALIVE = 'BRIDGE_ALIVE',
    BRIDGE_DEAD = 'BRIDGE_DEAD',
    /** novo — bridge que reiniciou sozinha explica um bloco de DRIVER_DEAD */
    BRIDGE_REBOOTED = 'BRIDGE_REBOOTED',
    DRIVER_ALIVE = 'DRIVER_ALIVE',
    DRIVER_DEAD = 'DRIVER_DEAD',
    DOOR_OPEN_SUCCESS = 'DOOR_OPEN_SUCCESS',
    DOOR_OPEN_FAULT = 'DOOR_OPEN_FAULT',
    /** novo — porta já aberta antes do comando */
    DOOR_ALREADY_OPENED = 'DOOR_ALREADY_OPENED',
    DOOR_CLOSED = 'DOOR_CLOSED',
    DRIVER_DOOR_TAMPERED = 'DRIVER_DOOR_TAMPERED',
    DRIVER_DOOR_RESTORED = 'DRIVER_DOOR_RESTORED',

    // §5.2 Energia, rádio e sirene
    SMPS_AC_OUT = 'SMPS_AC_OUT',
    SMPS_AC_RESTORED = 'SMPS_AC_RESTORED',
    SMPS_BATTERY_DISCONNECTED = 'SMPS_BATTERY_DISCONNECTED',
    SMPS_BATTERY_CONNECTED = 'SMPS_BATTERY_CONNECTED',
    /** novo */
    BLUETOOTH_CONNECTED = 'BLUETOOTH_CONNECTED',
    /** novo */
    BLUETOOTH_DISCONNECTED = 'BLUETOOTH_DISCONNECTED',
    /** novo */
    SIREN_TURNED_ON = 'SIREN_TURNED_ON',
    /** novo */
    SIREN_TURNED_OFF = 'SIREN_TURNED_OFF',

    // §5.3 Configuração — o acontecimento; a fotografia é o mlsw-modules-report
    SETTINGS_BRIDGE_ENROLLED = 'SETTINGS_BRIDGE_ENROLLED',
    SETTINGS_BRIDGE_UNENROLLED = 'SETTINGS_BRIDGE_UNENROLLED',
    SETTINGS_DRIVER_ENROLLED = 'SETTINGS_DRIVER_ENROLLED',
    SETTINGS_DRIVER_UNENROLLED = 'SETTINGS_DRIVER_UNENROLLED',

    // §5.4 Operação e administrador
    MENU_SETTINGS_ACCESS = 'MENU_SETTINGS_ACCESS',
    /** novo */
    MENU_SETTINGS_ACCESS_DENIED = 'MENU_SETTINGS_ACCESS_DENIED',
    MAINTENANCE_ACCESSED_BY_CODE = 'MAINTENANCE_ACCESSED_BY_CODE',
    ADMIN_OPEN_SINGLE_BOX = 'ADMIN_OPEN_SINGLE_BOX',
    ADMIN_OPEN_BULK_BOX = 'ADMIN_OPEN_BULK_BOX',
    ADMIN_OPEN_BULK_BOX_ERROR = 'ADMIN_OPEN_BULK_BOX_ERROR',
    /** novo — o fato agregado da rotina "liberar todos os boxes" */
    ADMIN_RELEASE_ALL_BOXES = 'ADMIN_RELEASE_ALL_BOXES',
    BOX_OUT_OF_SERVICE = 'BOX_OUT_OF_SERVICE',
    USER_REMOTE_RENT_LOOKUP = 'USER_REMOTE_RENT_LOOKUP',
    BOX_BACK_IN_SERVICE = 'BOX_BACK_IN_SERVICE',

    // §5.5 Sistema
    POWER_UP = 'POWER_UP',
    CONNECTED_TO_BROKER = 'CONNECTED_TO_BROKER',
    DISCONNECTED_FROM_BROKER = 'DISCONNECTED_FROM_BROKER',
    SYSTEM_RESET_REQUESTED = 'SYSTEM_RESET_REQUESTED',

    // Validador de documento por script
    /** `args`: {@link MlswDocumentValidatorDebugArgs} */
    DOCUMENT_VALIDATOR_DEBUG = 'DOCUMENT_VALIDATOR_DEBUG',
    /** `args`: {@link MlswDocumentValidatorErrorArgs} */
    DOCUMENT_VALIDATOR_ERROR = 'DOCUMENT_VALIDATOR_ERROR',
}

/** `args.profile` do MENU_SETTINGS_ACCESS (settings/product.h:51-56) */
export type MlswSettingsProfile = 'admin' | 'technician' | 'operator';

/** `args.reason` do SIREN_TURNED_OFF */
export type MlswSirenOffReason = 'command' | 'timeout';

/** `args.origin` do SYSTEM_RESET_REQUESTED */
export type MlswResetOrigin = 'local' | 'procedure';

/** Mensagem que o script passou ao `print_debug`, cortada em 256 caracteres */
export interface MlswDocumentValidatorDebugArgs {
    message: string;
}

/** Por que o script não respondeu `true` nem `false`; a reserva é recusada */
export type MlswDocumentValidatorErrorKind = 'exception' | 'timeout' | 'not_boolean';

export interface MlswDocumentValidatorErrorArgs {
    kind: MlswDocumentValidatorErrorKind;
    message: string;
}
