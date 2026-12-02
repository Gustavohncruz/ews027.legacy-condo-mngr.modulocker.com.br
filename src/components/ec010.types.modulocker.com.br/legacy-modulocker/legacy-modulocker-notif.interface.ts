export enum NotifStatus {
    FAILED = -1,
    CREATED = 0,
    STORED_ON_LOCAL_DB,
    ONLY_LOCAL,
    CHECKED_TO_POST,
    SENT,
    TO_BE_EXCLUDED,
};

export enum NotifType {
    TypeDebug = 0,
    TypeBox = 100,
    TypeTamper = 200,
    TypeSystem = 300,
    TypeConfig = 400,
    TypeCorreios = 500,
};

export enum NotifTag {

    DebugEntry = 0,

    // BoxScenario
    BoxLowLevelBox = 100,
    BoxScenarioChanged = 101,

    // Tamper
    TamperChanged = 200,

    // System Events
    BridgeEvent = 300,
    DriverEvent = 301,
    TicketEvent = 302,
    TicketSiren = 303,
    ACevent = 304,
    BatteryEvent = 305,
    APNevent = 306,
    SirenControlEvent = 307,
    SirenConnectionEvent = 308,
    BoxRawEvent = 309,
    Dropoff = 310,
    Pickup = 311,
    DoorLeftOpen = 312,
    ErrorOnOpenToOperation = 313,
    ErrorOnOpenOnTest = 314,
    AppUpdate = 315,
    OnlineEvent = 316,
    OfflineEvent = 317,
    DailyRebootEvent = 318,
    ConnectivityMonitorEvent = 319,

    // Eventos de configuração e acesso
    EntryOnConfigItf = 400,
    Maintenance = 401,
    BridgeOperation = 402,
    DriverOperation = 403,
    TamperOperation = 404,
    ErrorOnSendConfig = 405,
    UsersUpdate = 406,
    OpenTest = 407,

    // Eventos dos Correios
    CorreiosLogin = 500,
    CorreiosClockEvent = 501,
    CorreiosBlockBoxEvent = 502,
    CorreiosBoxAvailable = 503,
    CorreiosOperation = 504,
    CorreiosOnLineStatus = 505,

    // Admin
    AdminOpenMenu = 600,
    AdminCollect = 601,
    AdminAppend = 602,
    AdminBoxResolve = 603,

    // QR Code
    QrCodeCahta = 700,
    QrCodeBinary = 701,
    QrCodeDoitDecoded = 702,
    QrCodeInvalid = 703,

    // Inspeção
    InspectionOpen = 800,
};

export enum NotifCode {
    DebugCode = 0,

    // Códigos para os eventos de box
    BoxOpenedAfterDropoff = 100,
    BoxOpenedAfterPickup = 101,
    BoxUnenrolled = 102,
    BoxAvailable = 103,
    BoxWaitingPickup = 104,
    BoxTransactionOnGoing = 105,
    BoxTransactionFinished = 106,
    BoxExpired = 107,
    BoxFault = 108,
    BoxInactive = 109,
    BoxTampered = 110,

    // Códigos para os eventos de tamper
    TamperAlarm = 200,
    TampeRestored = 201,

    // Códidos para os eventos do sistema
    BridgeOffLine = 300,
    BridgeOnLine = 301,
    DriverOffLine = 302,
    DriverOnLine = 303,
    PowerUp = 304,
    KeepAlive = 305,
    TicketNewHash = 310,
    TicketError = 311,
    TickerExpiredCahta = 312,
    TicketConfig = 313,
    TicketTurnOffSiren = 314,
    ACsupplyOut = 320,
    ACsupplyIN = 321,
    BatteryDisconnected = 322,
    BatteryLowLevel = 323,
    BatteryFullCharged = 324,
    APNchanged = 330,
    SirenTurnedOn = 340,
    SirenTurnedOff = 341,
    SireneDisconnected = 342,
    SirenReconnected = 343,
    BoxIsOpen = 350,
    BoxClosedAfterIsOpen = 351,
    DropOff = 360,
    PickupOrder = 361,
    DoorLeftOpenAfterDropOff = 362,
    DoorLeftOpenAfterPickup = 363,
    ErrorOnDoorOpenForDropoff = 370,
    ErrorOnDoorOpenForPickup = 371,
    ErrorOnDoorOpenForTest = 372,
    AppUpdateStarted = 373,
    AppUpdateDownloadProgress = 374,
    AppUpdateSignatureVerificationStarted = 375,
    AppUpdateInstallStarted = 376,
    AppUpdateError = 377,
    AppUpdateCanceled = 378,
    AppUpdateFinished = 379,
    DailyRebootTriggered = 380,
    ConnectivityCheckFailed = 381,
    ConnectivityResetTriggered = 382,
    ConnectivityRestored = 383,

    // Códigos para os eventos de acesso e configuração
    EntryOnConfig = 400,
    EmergencyOpenBox = 401,
    BridgeEnroll = 402,
    BridgeUneroll = 403,
    DriverEnroll = 404,
    DriverUneroll = 405,
    TamperEnroll = 406,
    TamperUneroll = 407,
    ErroOnSendConfig = 408,
    UserUpdateActionRequest = 409,
    UserUpdateFinished = 410,
    UserUpdateInvalidUser = 411,
    DoorTestSingle = 412,
    DoorTestAll = 413,
    DoorTestSiren = 414,

    // Códigos para os eventos dos Correios
    CorreiosLoggedIn = 500,
    CorreiosLoggedOff = 501,
    CorreiosClockAdjusted = 502,
    CorreiosBlockedBox = 503,
    CorreiosUnblockedBox = 504,
    CorreiosNoBoxAvailable = 505,
    CorreiosNoBoxFromSizeAvailable = 506,
    CorreiosOperationPickup = 507,
    CorreiosOperationDelivery = 508,
    CorreiosOnLine = 509,
    CorreiosOffLine = 510,

    // Menu do Síndico
    AdminOpenBoxEntry = 600,
    AdminRequestOpen = 601,
    AdminCloseBox = 602,
    AdminRequestOpenAll = 603,
    AdminCloseAll = 604,
    AdminErrorOnArgs = 605,
    AdminErrorOnOpen = 606,
    AdminExitFromMenu = 607,
    AdminErroNoBoxesToOpen = 608,
    AdminCheckDoorIsClosed = 609,
    AdminDoorsIsClosed = 610,
    AdminDoorIsNotClosed = 611,
    AdminCheckAllDoorsIsClosed = 612,
    AdminCollectItem = 613,
    AdminAppendItem = 614,
    AdminResolveBox = 615,
    AdminResolveBoxExit = 616,
    AdminResolveConfirm = 617,
    AdminResolveCancel = 618,
    AdminResolveSuccess = 619,
    AdminResolveErrorDoorIsOpen = 620,
    AdminResolveConfirmError = 621,
    AdminResolveCancelError = 622,
    AdminResolveNewAttemp = 623,

    // QR Code
    QrCodeCahtaReceived = 700,
    QrCodeBinaryReceived = 701,
    QrCodeDoitDispatched = 702,
    QrCodeInvalidCrc = 703,
    QrCodeInvalidFormat = 704,
    QrCodeInvalidTime = 705,
    QrCodeInvalidDevice = 706,
    QrCodeInvalidAccess = 707,
    QrCodeBinaryWrongDevice = 708,
    QrCodeExpiredPick = 709,

    // Inspeção
    InspectionBoxOpened = 800,
    InspectionBoxOpenError = 801,
    InspectionBoxClosed = 802,
    InspectionBoxLeftOpen = 803,
    InspectionBoxOccupied = 804,
};

export interface LegacyModulockerNotifInterface {
    DTNOTIF: Date;
    TPNOTIF: NotifType;
    TGNOTIF: NotifTag;
    CDNOTIF: NotifCode;
    TAG: number;
    MSG: string;
    OBJ: string;
    ARGNOTIF: number;
    SERIANUMBER?: string;
}

export interface LegacyEventNormalizedInterface {
    at: Date;
    notifType: NotifType;
    notifTag: NotifTag;
    notifCode: NotifCode;
    tag: number;
    message: string;
    obj: string;
    arg: number;
    serialNumber?: string;
}

export const translateNotif = new Map([
    ["at", "DTNOTIF"],
    ["notifType", "TPNOTIF"],
    ["notifTag", "TGNOTIF"],
    ["notifCode", "CDNOTIF"],
    ["tag", "TAG"],
    ["message", "MSG"],
    ["obj", "OBJ"],
    ["arg", "ARGNOTIF"],
    ["serialNumber", "SERIANUMBER"]
])

export const getAllNotifStatusValues = (): string[] => {
    return Object.values(NotifStatus)
        .filter(value => typeof value === 'number')
        .map(value => value.toString());
};

export const getAllNotifTypeValues = (): string[] => {
    return Object.values(NotifType)
        .filter(value => typeof value === 'number')
        .map(value => value.toString());
};

export const getAllNotifTagValues = (): string[] => {
    return Object.values(NotifTag)
        .filter(value => typeof value === 'number')
        .map(value => value.toString());
};

export const getAllNotifCodeValues = (): string[] => {
    return Object.values(NotifCode)
        .filter(value => typeof value === 'number')
        .map(value => value.toString());
};
