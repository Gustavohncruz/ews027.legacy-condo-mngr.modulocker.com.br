export enum DeviceEventEnum {
    // Eventos do sistema
    PowerUp = 0,
    AppReset = 1,
    AndroidReset = 2,

    // Acesso ao menu do técnico
    LoginOnSystemSettings = 3,

    // Eventos de registro dos módulos
    ControllerOrBridgeEnrolling = 4,
    ControllerOrBridgeUnenrolling = 5,
    DriverEnrolling = 6,
    DriverUnenrolling = 7,

    // Bridge ou controladora link de comunicação
    ControllerOrBridgeAlive = 8,
    ControllerOrBridgeDead = 9,

    // Driver link de comunicação
    DriverAlive = 10,
    DriverDead = 11,

    // Driver eventos de porta e entrada auxiliar
    BoxDoorOpen = 12,
    BoxDoorTampered = 13,
    BoxDoorRestored = 14,
    BoxAuxTampered = 15,
    BoxAuxRestored = 16,
    BoxErrorOnOpen = 17,
    BoxLeftOpen = 18,
    BoxClosedAfterLeftOpen = 19,

    // Eventos da rede AC
    PowerAcOut = 20,
    PowerAcRestored = 21,

    // Eventos da bateria
    BatteryDisconnected = 22,
    BatteryCharging = 23,
    BatteryFullCharged = 24,
    BatteryLowLevel = 25,
    BatteryCutOff = 26,

    // Eventos de update do APK
    UpdateApkScheduled = 27,
    UpdateApkWaitingToStart = 28,
    UpdateApkStartDownload = 29,
    UpdateApkErrorOnDownload = 30,
    UpdateApkErrorOnSignature = 31,
    UpdateApkStartReplace = 32,
    UpdateApkErrorOnReplace = 33,
    UpdateApkFinishedWithSuccess = 34,

    // Eventos de manutenção do banco de dados local
    UploadLocalDatabaseRequested = 35,
    UploadLocalDatabaseSuccess = 36,
    UploadLocalDatabaseError = 37,
    DownloadLocalDatabaseRequested = 38,
    DownloadLocalDatabaseSuccess = 39,
    DownloadLocalDatabaseError = 40,

    // Eventos de Oscilação
    BoxDoorTamperedUnstable = 41,
    BoxDoorTamperedStabilized = 42,

    // Eventos de porta
    BoxObstructed = 43,
    BoxUnlockSuccess = 44,
    BoxFailedToUnlock = 45,

    // Tela congelada; app reiniciado pelo watchdog
    UiFrozen = 46,

    // Recuperacao de rede e reboot diario
    // O enum device_event_type da tbl_124 (ews005) vai de '0' a '50': valor
    // acima disso exige migration la antes de entrar aqui.
    NetworkRecoveryStepStarted = 47,
    NetworkRecoveryStepFinished = 48,
    DailyRebootStarted = 49,
}
