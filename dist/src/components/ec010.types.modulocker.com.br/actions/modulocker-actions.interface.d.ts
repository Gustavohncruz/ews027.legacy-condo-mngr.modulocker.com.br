import { IModulockerSet } from "../modulocker/modulocker-set.interface";
import { IRpcCommandResult } from "../actions/modulocker-rpc-commander.interface";
export declare enum ActionTypes {
    purgeAllBoxes = 0,
    getStatus = 1,
    appUpdate = 2,
    updateUnitAndUserSettings = 3,
    cancelTransaction = 4,
    updateTransactionExpiresDate = 5,
    restoreBoxToAvailable = 6,
    turnOffSirene = 7,
    resolveBoxForTransaction = 8,
    updateDeviceSettings = 9,
    turnOnSirene = 10,
    setBoxScenario = 11,
    autoReset = 12,
    normalizeBox = 13
}
export declare enum ActionCommandTypes {
    purgeAllBoxes = 0,
    getStatus = 1,
    appUpdate = 2,
    turnOffSirene = 3,
    autoReset = 4,
    execSql = 5,
    updateSettings = 6,
    updateTransaction = 7,
    AppReset = 100,
    DeviceStatus = 101,
    DeviceSettings = 102,
    SirenTurnOn = 103,
    SirenTurnOff = 104,
    UpdateApp = 105,
    BusinessSettingsChanged = 106,
    OpenSingleBox = 107,
    ExecuteSql = 108,
    PriceTableChanged = 109,
    TransactionFinish = 110,
    TransactionRestoreAfterLeftOpen = 111,
    TransaftionRestoreAfterTampered = 112,
    BoxRestoreBeforeTampered = 113,
    TransactionReleaseNotPaid = 114,
    TransactionReleaseNetworkError = 115,
    ReleaseAfterErrorOnFirst = 116,
    ReleaseAfterErrorOnNext = 117,
    UpdateOperationalSettings = 118,
    UpdateTransaction = 119,
    UpdateSettings = 120,
    InvalidAction = 65535
}
export declare enum ActionResults {
    Ok = 0,
    InvalidJson = 1,
    InvalidTid = 2,
    InvalidArgs = 3,
    Disabled = 4,
    Timeout = 5,
    Exception = 6
}
export interface IActionData {
    idx?: number;
    action: ActionTypes | any;
}
export interface IActionRequest extends IActionData {
    args: any;
}
export interface IActionReply extends IActionData {
    at: Date;
    result: ActionResults | any;
    data: IRpcCommandResult | any;
}
export interface IActionStore extends IActionRequest, IActionReply {
    id?: string;
    modulocker?: IModulockerSet;
}
