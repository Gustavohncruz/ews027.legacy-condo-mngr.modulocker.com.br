/**
 * Lista fechada dos steps de reserva — CONTRATO_MLSW §7.1 (15 steps).
 *
 * Grafia `snake_case` para todos, inclusive `user_entry_code`.
 */
export enum MlswRentStepType {
    Started = 'started',
    UserEntryCode = 'user_entry_code',
    UserEntryCodeFailed = 'user_entry_code_failed',
    DoorOpened = 'door_opened',
    DoorOpenFailed = 'door_open_failed',
    DoorAlreadyOpened = 'door_already_opened',
    DoorClosed = 'door_closed',
    /** "sim, continuo usando" da tela itf_008_ask_to_continue — não é abertura de porta */
    UserStillUsing = 'user_still_using',
    DoorTampered = 'door_tampered',
    DoorClosedAfterTampered = 'door_closed_after_tampered',
    BoxOutOfService = 'box_out_of_service',
    ReleasedByTimeout = 'released_by_timeout',
    FinishedByUser = 'finished_by_user',
    FinishedByAdmin = 'finished_by_admin',
    /** encerramento pelo painel, via mlsw-rent-cancel (§2.12) */
    FinishedByServer = 'finished_by_server',
}

/** `args.flow` dos steps de digitação de código */
export type MlswRentStepFlow = 'dropoff' | 'pickup';

/** `args.origin` do finished_by_admin */
export type MlswRentStepAdminOrigin = 'single' | 'bulk' | 'release_all';
