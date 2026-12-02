//---------------------------------------------------------------------------------------------------------------------------------------
//                                 Estruturas de dados enviadas pelo hardware
//---------------------------------------------------------------------------------------------------------------------------------------
export enum ModulockerEventTypeEnum {
    PowerUp = 0,
    // Status da comunicação com as placas
    BridgeAlive = 1,
    BridgeDead = 2,
    DriverAlive = 3,
    DriverDead = 4,
    // Status da fonte
    AcFault = 5,
    AcRestored = 6,
    BatteryFault = 7,
    BatteryLowLevel = 8,
    BatteryRestored = 9,
    // Erro nas operações do box
    DoorErrorOnOpen = 10,
    DoorLeftOpen = 11,
    DoorClosedBeforeLeftOpen = 12,
    // Alteração das configurações do sistema
    ChangeFactorySettings = 13,
    // Acesso aos menus via qrcode
    EntryOnServiceMenu = 14,
    ExitFromServiceMenu = 15,
    EntryOnAdminMenu = 16,
    ExitFromAdminMenu = 17,
    // Credenciais de acesso inválidas
    ReadedInvalidQrCode = 18,
    ReadedInvalidPassword = 19,
    // Conexão com o broker
    BrokerDisconnected = 20,
    BrokerConnected = 21,
    // Acesso aos menus e comandos que alteram a aplicação
    OpenAndroidSettings = 22,
    ActionToResetApp = 23,
    UpdateSettings = 24,
    // APK UPDATE
    ApkUpdateRequested = 25,
    ApkDownloaded = 26,
    ApkStartUpdate = 27,
    ApkUpdateError = 28,
    //Alarms
    BoxTampered = 29,
    AuxiliarTampered = 30,
    BoxTamperedRestored = 31,
    AuxiliarTamperRestored = 32,
    SirenTurnedOn = 33,
    SirenTurnedOff = 34
}

export enum ModulockerEventTypeNameEnum {
    PowerUp = '',
    // Status da comunicação com as placas
    BridgeAlive = '',
    BridgeDead = '',
    DriverAlive = '',
    DriverDead = '',
    // Status da fonte
    AcFault = '',
    AcRestored = '',
    BatteryFault = '',
    BatteryLowLevel = '',
    BatteryRestored = '',
    // Erro nas operações do box
    DoorErrorOnOpen = '',
    DoorLeftOpen = '',
    DoorClosedBeforeLeftOpen = '',
    // Alteração das configurações do sistema
    ChangeFactorySettings = '',
    // Acesso aos menus via qrcode
    EntryOnServiceMenu = '',
    ExitFromServiceMenu = '',
    EntryOnAdminMenu = '',
    ExitFromAdminMenu = '',
    // Credenciais de acesso inválidas
    ReadedInvalidQrCode = '',
    ReadedInvalidPassword = '',
    // Conexão com o broker
    BrokerDisconnected = '',
    BrokerConnected = '',
    // Acesso aos menus e comandos que alteram a aplicação
    OpenAndroidSettings = '',
    ActionToResetApp = '',
    UpdateSettings = '',
    // APK UPDATE
    ApkUpdateRequested = '',
    ApkDownloaded = '',
    ApkStarUpdate = '',
    ApkUpdateError = ''
}