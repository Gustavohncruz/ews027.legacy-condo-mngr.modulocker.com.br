"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllNotifCodeValues = exports.getAllNotifTagValues = exports.getAllNotifTypeValues = exports.getAllNotifStatusValues = exports.translateNotif = exports.NotifCode = exports.NotifTag = exports.NotifType = exports.NotifStatus = void 0;
var NotifStatus;
(function (NotifStatus) {
    NotifStatus[NotifStatus["FAILED"] = -1] = "FAILED";
    NotifStatus[NotifStatus["CREATED"] = 0] = "CREATED";
    NotifStatus[NotifStatus["STORED_ON_LOCAL_DB"] = 1] = "STORED_ON_LOCAL_DB";
    NotifStatus[NotifStatus["ONLY_LOCAL"] = 2] = "ONLY_LOCAL";
    NotifStatus[NotifStatus["CHECKED_TO_POST"] = 3] = "CHECKED_TO_POST";
    NotifStatus[NotifStatus["SENT"] = 4] = "SENT";
    NotifStatus[NotifStatus["TO_BE_EXCLUDED"] = 5] = "TO_BE_EXCLUDED";
})(NotifStatus || (exports.NotifStatus = NotifStatus = {}));
;
var NotifType;
(function (NotifType) {
    NotifType[NotifType["TypeDebug"] = 0] = "TypeDebug";
    NotifType[NotifType["TypeBox"] = 100] = "TypeBox";
    NotifType[NotifType["TypeTamper"] = 200] = "TypeTamper";
    NotifType[NotifType["TypeSystem"] = 300] = "TypeSystem";
    NotifType[NotifType["TypeConfig"] = 400] = "TypeConfig";
    NotifType[NotifType["TypeCorreios"] = 500] = "TypeCorreios";
})(NotifType || (exports.NotifType = NotifType = {}));
;
var NotifTag;
(function (NotifTag) {
    NotifTag[NotifTag["DebugEntry"] = 0] = "DebugEntry";
    NotifTag[NotifTag["BoxLowLevelBox"] = 100] = "BoxLowLevelBox";
    NotifTag[NotifTag["BoxScenarioChanged"] = 101] = "BoxScenarioChanged";
    NotifTag[NotifTag["TamperChanged"] = 200] = "TamperChanged";
    NotifTag[NotifTag["BridgeEvent"] = 300] = "BridgeEvent";
    NotifTag[NotifTag["DriverEvent"] = 301] = "DriverEvent";
    NotifTag[NotifTag["TicketEvent"] = 302] = "TicketEvent";
    NotifTag[NotifTag["TicketSiren"] = 303] = "TicketSiren";
    NotifTag[NotifTag["ACevent"] = 304] = "ACevent";
    NotifTag[NotifTag["BatteryEvent"] = 305] = "BatteryEvent";
    NotifTag[NotifTag["APNevent"] = 306] = "APNevent";
    NotifTag[NotifTag["SirenControlEvent"] = 307] = "SirenControlEvent";
    NotifTag[NotifTag["SirenConnectionEvent"] = 308] = "SirenConnectionEvent";
    NotifTag[NotifTag["BoxRawEvent"] = 309] = "BoxRawEvent";
    NotifTag[NotifTag["Dropoff"] = 310] = "Dropoff";
    NotifTag[NotifTag["Pickup"] = 311] = "Pickup";
    NotifTag[NotifTag["DoorLeftOpen"] = 312] = "DoorLeftOpen";
    NotifTag[NotifTag["ErrorOnOpenToOperation"] = 313] = "ErrorOnOpenToOperation";
    NotifTag[NotifTag["ErrorOnOpenOnTest"] = 314] = "ErrorOnOpenOnTest";
    NotifTag[NotifTag["AppUpdate"] = 315] = "AppUpdate";
    NotifTag[NotifTag["OnlineEvent"] = 316] = "OnlineEvent";
    NotifTag[NotifTag["OfflineEvent"] = 317] = "OfflineEvent";
    NotifTag[NotifTag["DailyRebootEvent"] = 318] = "DailyRebootEvent";
    NotifTag[NotifTag["ConnectivityMonitorEvent"] = 319] = "ConnectivityMonitorEvent";
    NotifTag[NotifTag["EntryOnConfigItf"] = 400] = "EntryOnConfigItf";
    NotifTag[NotifTag["Maintenance"] = 401] = "Maintenance";
    NotifTag[NotifTag["BridgeOperation"] = 402] = "BridgeOperation";
    NotifTag[NotifTag["DriverOperation"] = 403] = "DriverOperation";
    NotifTag[NotifTag["TamperOperation"] = 404] = "TamperOperation";
    NotifTag[NotifTag["ErrorOnSendConfig"] = 405] = "ErrorOnSendConfig";
    NotifTag[NotifTag["UsersUpdate"] = 406] = "UsersUpdate";
    NotifTag[NotifTag["OpenTest"] = 407] = "OpenTest";
    NotifTag[NotifTag["CorreiosLogin"] = 500] = "CorreiosLogin";
    NotifTag[NotifTag["CorreiosClockEvent"] = 501] = "CorreiosClockEvent";
    NotifTag[NotifTag["CorreiosBlockBoxEvent"] = 502] = "CorreiosBlockBoxEvent";
    NotifTag[NotifTag["CorreiosBoxAvailable"] = 503] = "CorreiosBoxAvailable";
    NotifTag[NotifTag["CorreiosOperation"] = 504] = "CorreiosOperation";
    NotifTag[NotifTag["CorreiosOnLineStatus"] = 505] = "CorreiosOnLineStatus";
    NotifTag[NotifTag["AdminOpenMenu"] = 600] = "AdminOpenMenu";
    NotifTag[NotifTag["AdminCollect"] = 601] = "AdminCollect";
    NotifTag[NotifTag["AdminAppend"] = 602] = "AdminAppend";
    NotifTag[NotifTag["AdminBoxResolve"] = 603] = "AdminBoxResolve";
    NotifTag[NotifTag["QrCodeCahta"] = 700] = "QrCodeCahta";
    NotifTag[NotifTag["QrCodeBinary"] = 701] = "QrCodeBinary";
    NotifTag[NotifTag["QrCodeDoitDecoded"] = 702] = "QrCodeDoitDecoded";
    NotifTag[NotifTag["QrCodeInvalid"] = 703] = "QrCodeInvalid";
    NotifTag[NotifTag["InspectionOpen"] = 800] = "InspectionOpen";
})(NotifTag || (exports.NotifTag = NotifTag = {}));
;
var NotifCode;
(function (NotifCode) {
    NotifCode[NotifCode["DebugCode"] = 0] = "DebugCode";
    NotifCode[NotifCode["BoxOpenedAfterDropoff"] = 100] = "BoxOpenedAfterDropoff";
    NotifCode[NotifCode["BoxOpenedAfterPickup"] = 101] = "BoxOpenedAfterPickup";
    NotifCode[NotifCode["BoxUnenrolled"] = 102] = "BoxUnenrolled";
    NotifCode[NotifCode["BoxAvailable"] = 103] = "BoxAvailable";
    NotifCode[NotifCode["BoxWaitingPickup"] = 104] = "BoxWaitingPickup";
    NotifCode[NotifCode["BoxTransactionOnGoing"] = 105] = "BoxTransactionOnGoing";
    NotifCode[NotifCode["BoxTransactionFinished"] = 106] = "BoxTransactionFinished";
    NotifCode[NotifCode["BoxExpired"] = 107] = "BoxExpired";
    NotifCode[NotifCode["BoxFault"] = 108] = "BoxFault";
    NotifCode[NotifCode["BoxInactive"] = 109] = "BoxInactive";
    NotifCode[NotifCode["BoxTampered"] = 110] = "BoxTampered";
    NotifCode[NotifCode["TamperAlarm"] = 200] = "TamperAlarm";
    NotifCode[NotifCode["TampeRestored"] = 201] = "TampeRestored";
    NotifCode[NotifCode["BridgeOffLine"] = 300] = "BridgeOffLine";
    NotifCode[NotifCode["BridgeOnLine"] = 301] = "BridgeOnLine";
    NotifCode[NotifCode["DriverOffLine"] = 302] = "DriverOffLine";
    NotifCode[NotifCode["DriverOnLine"] = 303] = "DriverOnLine";
    NotifCode[NotifCode["PowerUp"] = 304] = "PowerUp";
    NotifCode[NotifCode["KeepAlive"] = 305] = "KeepAlive";
    NotifCode[NotifCode["TicketNewHash"] = 310] = "TicketNewHash";
    NotifCode[NotifCode["TicketError"] = 311] = "TicketError";
    NotifCode[NotifCode["TickerExpiredCahta"] = 312] = "TickerExpiredCahta";
    NotifCode[NotifCode["TicketConfig"] = 313] = "TicketConfig";
    NotifCode[NotifCode["TicketTurnOffSiren"] = 314] = "TicketTurnOffSiren";
    NotifCode[NotifCode["ACsupplyOut"] = 320] = "ACsupplyOut";
    NotifCode[NotifCode["ACsupplyIN"] = 321] = "ACsupplyIN";
    NotifCode[NotifCode["BatteryDisconnected"] = 322] = "BatteryDisconnected";
    NotifCode[NotifCode["BatteryLowLevel"] = 323] = "BatteryLowLevel";
    NotifCode[NotifCode["BatteryFullCharged"] = 324] = "BatteryFullCharged";
    NotifCode[NotifCode["APNchanged"] = 330] = "APNchanged";
    NotifCode[NotifCode["SirenTurnedOn"] = 340] = "SirenTurnedOn";
    NotifCode[NotifCode["SirenTurnedOff"] = 341] = "SirenTurnedOff";
    NotifCode[NotifCode["SireneDisconnected"] = 342] = "SireneDisconnected";
    NotifCode[NotifCode["SirenReconnected"] = 343] = "SirenReconnected";
    NotifCode[NotifCode["BoxIsOpen"] = 350] = "BoxIsOpen";
    NotifCode[NotifCode["BoxClosedAfterIsOpen"] = 351] = "BoxClosedAfterIsOpen";
    NotifCode[NotifCode["DropOff"] = 360] = "DropOff";
    NotifCode[NotifCode["PickupOrder"] = 361] = "PickupOrder";
    NotifCode[NotifCode["DoorLeftOpenAfterDropOff"] = 362] = "DoorLeftOpenAfterDropOff";
    NotifCode[NotifCode["DoorLeftOpenAfterPickup"] = 363] = "DoorLeftOpenAfterPickup";
    NotifCode[NotifCode["ErrorOnDoorOpenForDropoff"] = 370] = "ErrorOnDoorOpenForDropoff";
    NotifCode[NotifCode["ErrorOnDoorOpenForPickup"] = 371] = "ErrorOnDoorOpenForPickup";
    NotifCode[NotifCode["ErrorOnDoorOpenForTest"] = 372] = "ErrorOnDoorOpenForTest";
    NotifCode[NotifCode["AppUpdateStarted"] = 373] = "AppUpdateStarted";
    NotifCode[NotifCode["AppUpdateDownloadProgress"] = 374] = "AppUpdateDownloadProgress";
    NotifCode[NotifCode["AppUpdateSignatureVerificationStarted"] = 375] = "AppUpdateSignatureVerificationStarted";
    NotifCode[NotifCode["AppUpdateInstallStarted"] = 376] = "AppUpdateInstallStarted";
    NotifCode[NotifCode["AppUpdateError"] = 377] = "AppUpdateError";
    NotifCode[NotifCode["AppUpdateCanceled"] = 378] = "AppUpdateCanceled";
    NotifCode[NotifCode["AppUpdateFinished"] = 379] = "AppUpdateFinished";
    NotifCode[NotifCode["DailyRebootTriggered"] = 380] = "DailyRebootTriggered";
    NotifCode[NotifCode["ConnectivityCheckFailed"] = 381] = "ConnectivityCheckFailed";
    NotifCode[NotifCode["ConnectivityResetTriggered"] = 382] = "ConnectivityResetTriggered";
    NotifCode[NotifCode["ConnectivityRestored"] = 383] = "ConnectivityRestored";
    NotifCode[NotifCode["EntryOnConfig"] = 400] = "EntryOnConfig";
    NotifCode[NotifCode["EmergencyOpenBox"] = 401] = "EmergencyOpenBox";
    NotifCode[NotifCode["BridgeEnroll"] = 402] = "BridgeEnroll";
    NotifCode[NotifCode["BridgeUneroll"] = 403] = "BridgeUneroll";
    NotifCode[NotifCode["DriverEnroll"] = 404] = "DriverEnroll";
    NotifCode[NotifCode["DriverUneroll"] = 405] = "DriverUneroll";
    NotifCode[NotifCode["TamperEnroll"] = 406] = "TamperEnroll";
    NotifCode[NotifCode["TamperUneroll"] = 407] = "TamperUneroll";
    NotifCode[NotifCode["ErroOnSendConfig"] = 408] = "ErroOnSendConfig";
    NotifCode[NotifCode["UserUpdateActionRequest"] = 409] = "UserUpdateActionRequest";
    NotifCode[NotifCode["UserUpdateFinished"] = 410] = "UserUpdateFinished";
    NotifCode[NotifCode["UserUpdateInvalidUser"] = 411] = "UserUpdateInvalidUser";
    NotifCode[NotifCode["DoorTestSingle"] = 412] = "DoorTestSingle";
    NotifCode[NotifCode["DoorTestAll"] = 413] = "DoorTestAll";
    NotifCode[NotifCode["DoorTestSiren"] = 414] = "DoorTestSiren";
    NotifCode[NotifCode["CorreiosLoggedIn"] = 500] = "CorreiosLoggedIn";
    NotifCode[NotifCode["CorreiosLoggedOff"] = 501] = "CorreiosLoggedOff";
    NotifCode[NotifCode["CorreiosClockAdjusted"] = 502] = "CorreiosClockAdjusted";
    NotifCode[NotifCode["CorreiosBlockedBox"] = 503] = "CorreiosBlockedBox";
    NotifCode[NotifCode["CorreiosUnblockedBox"] = 504] = "CorreiosUnblockedBox";
    NotifCode[NotifCode["CorreiosNoBoxAvailable"] = 505] = "CorreiosNoBoxAvailable";
    NotifCode[NotifCode["CorreiosNoBoxFromSizeAvailable"] = 506] = "CorreiosNoBoxFromSizeAvailable";
    NotifCode[NotifCode["CorreiosOperationPickup"] = 507] = "CorreiosOperationPickup";
    NotifCode[NotifCode["CorreiosOperationDelivery"] = 508] = "CorreiosOperationDelivery";
    NotifCode[NotifCode["CorreiosOnLine"] = 509] = "CorreiosOnLine";
    NotifCode[NotifCode["CorreiosOffLine"] = 510] = "CorreiosOffLine";
    NotifCode[NotifCode["AdminOpenBoxEntry"] = 600] = "AdminOpenBoxEntry";
    NotifCode[NotifCode["AdminRequestOpen"] = 601] = "AdminRequestOpen";
    NotifCode[NotifCode["AdminCloseBox"] = 602] = "AdminCloseBox";
    NotifCode[NotifCode["AdminRequestOpenAll"] = 603] = "AdminRequestOpenAll";
    NotifCode[NotifCode["AdminCloseAll"] = 604] = "AdminCloseAll";
    NotifCode[NotifCode["AdminErrorOnArgs"] = 605] = "AdminErrorOnArgs";
    NotifCode[NotifCode["AdminErrorOnOpen"] = 606] = "AdminErrorOnOpen";
    NotifCode[NotifCode["AdminExitFromMenu"] = 607] = "AdminExitFromMenu";
    NotifCode[NotifCode["AdminErroNoBoxesToOpen"] = 608] = "AdminErroNoBoxesToOpen";
    NotifCode[NotifCode["AdminCheckDoorIsClosed"] = 609] = "AdminCheckDoorIsClosed";
    NotifCode[NotifCode["AdminDoorsIsClosed"] = 610] = "AdminDoorsIsClosed";
    NotifCode[NotifCode["AdminDoorIsNotClosed"] = 611] = "AdminDoorIsNotClosed";
    NotifCode[NotifCode["AdminCheckAllDoorsIsClosed"] = 612] = "AdminCheckAllDoorsIsClosed";
    NotifCode[NotifCode["AdminCollectItem"] = 613] = "AdminCollectItem";
    NotifCode[NotifCode["AdminAppendItem"] = 614] = "AdminAppendItem";
    NotifCode[NotifCode["AdminResolveBox"] = 615] = "AdminResolveBox";
    NotifCode[NotifCode["AdminResolveBoxExit"] = 616] = "AdminResolveBoxExit";
    NotifCode[NotifCode["AdminResolveConfirm"] = 617] = "AdminResolveConfirm";
    NotifCode[NotifCode["AdminResolveCancel"] = 618] = "AdminResolveCancel";
    NotifCode[NotifCode["AdminResolveSuccess"] = 619] = "AdminResolveSuccess";
    NotifCode[NotifCode["AdminResolveErrorDoorIsOpen"] = 620] = "AdminResolveErrorDoorIsOpen";
    NotifCode[NotifCode["AdminResolveConfirmError"] = 621] = "AdminResolveConfirmError";
    NotifCode[NotifCode["AdminResolveCancelError"] = 622] = "AdminResolveCancelError";
    NotifCode[NotifCode["AdminResolveNewAttemp"] = 623] = "AdminResolveNewAttemp";
    NotifCode[NotifCode["QrCodeCahtaReceived"] = 700] = "QrCodeCahtaReceived";
    NotifCode[NotifCode["QrCodeBinaryReceived"] = 701] = "QrCodeBinaryReceived";
    NotifCode[NotifCode["QrCodeDoitDispatched"] = 702] = "QrCodeDoitDispatched";
    NotifCode[NotifCode["QrCodeInvalidCrc"] = 703] = "QrCodeInvalidCrc";
    NotifCode[NotifCode["QrCodeInvalidFormat"] = 704] = "QrCodeInvalidFormat";
    NotifCode[NotifCode["QrCodeInvalidTime"] = 705] = "QrCodeInvalidTime";
    NotifCode[NotifCode["QrCodeInvalidDevice"] = 706] = "QrCodeInvalidDevice";
    NotifCode[NotifCode["QrCodeInvalidAccess"] = 707] = "QrCodeInvalidAccess";
    NotifCode[NotifCode["QrCodeBinaryWrongDevice"] = 708] = "QrCodeBinaryWrongDevice";
    NotifCode[NotifCode["QrCodeExpiredPick"] = 709] = "QrCodeExpiredPick";
    NotifCode[NotifCode["InspectionBoxOpened"] = 800] = "InspectionBoxOpened";
    NotifCode[NotifCode["InspectionBoxOpenError"] = 801] = "InspectionBoxOpenError";
    NotifCode[NotifCode["InspectionBoxClosed"] = 802] = "InspectionBoxClosed";
    NotifCode[NotifCode["InspectionBoxLeftOpen"] = 803] = "InspectionBoxLeftOpen";
    NotifCode[NotifCode["InspectionBoxOccupied"] = 804] = "InspectionBoxOccupied";
})(NotifCode || (exports.NotifCode = NotifCode = {}));
;
exports.translateNotif = new Map([
    ["at", "DTNOTIF"],
    ["notifType", "TPNOTIF"],
    ["notifTag", "TGNOTIF"],
    ["notifCode", "CDNOTIF"],
    ["tag", "TAG"],
    ["message", "MSG"],
    ["obj", "OBJ"],
    ["arg", "ARGNOTIF"],
    ["serialNumber", "SERIANUMBER"]
]);
const getAllNotifStatusValues = () => {
    return Object.values(NotifStatus)
        .filter(value => typeof value === 'number')
        .map(value => value.toString());
};
exports.getAllNotifStatusValues = getAllNotifStatusValues;
const getAllNotifTypeValues = () => {
    return Object.values(NotifType)
        .filter(value => typeof value === 'number')
        .map(value => value.toString());
};
exports.getAllNotifTypeValues = getAllNotifTypeValues;
const getAllNotifTagValues = () => {
    return Object.values(NotifTag)
        .filter(value => typeof value === 'number')
        .map(value => value.toString());
};
exports.getAllNotifTagValues = getAllNotifTagValues;
const getAllNotifCodeValues = () => {
    return Object.values(NotifCode)
        .filter(value => typeof value === 'number')
        .map(value => value.toString());
};
exports.getAllNotifCodeValues = getAllNotifCodeValues;
//# sourceMappingURL=legacy-modulocker-notif.interface.js.map