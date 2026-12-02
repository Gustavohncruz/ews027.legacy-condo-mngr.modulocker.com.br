export declare enum MlswRentStepType {
    Started = "started",
    UserEntryCode = "user_entry_code",
    UserEntryCodeFailed = "user_entry_code_failed",
    DoorOpened = "door_opened",
    DoorOpenFailed = "door_open_failed",
    DoorAlreadyOpened = "door_already_opened",
    DoorClosed = "door_closed",
    UserStillUsing = "user_still_using",
    DoorTampered = "door_tampered",
    DoorClosedAfterTampered = "door_closed_after_tampered",
    BoxOutOfService = "box_out_of_service",
    ReleasedByTimeout = "released_by_timeout",
    FinishedByUser = "finished_by_user",
    FinishedByAdmin = "finished_by_admin",
    FinishedByServer = "finished_by_server"
}
export type MlswRentStepFlow = 'dropoff' | 'pickup';
export type MlswRentStepAdminOrigin = 'single' | 'bulk' | 'release_all';
