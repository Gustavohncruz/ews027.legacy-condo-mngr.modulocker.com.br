"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionRpcResult = exports.TransactionAttributes = exports.TransactionLabelsMode = exports.TransactionMode = exports.TransactionSignalEvents = void 0;
var TransactionSignalEvents;
(function (TransactionSignalEvents) {
    TransactionSignalEvents[TransactionSignalEvents["created"] = 0] = "created";
    TransactionSignalEvents[TransactionSignalEvents["createdAndDoorLeftOpen"] = 1] = "createdAndDoorLeftOpen";
    TransactionSignalEvents[TransactionSignalEvents["pickedAndDoorClosed"] = 2] = "pickedAndDoorClosed";
    TransactionSignalEvents[TransactionSignalEvents["pickedAndDoorLeftOpen"] = 3] = "pickedAndDoorLeftOpen";
    TransactionSignalEvents[TransactionSignalEvents["errorOnDoorOpenPick"] = 4] = "errorOnDoorOpenPick";
    TransactionSignalEvents[TransactionSignalEvents["expiredOnPick"] = 5] = "expiredOnPick";
    TransactionSignalEvents[TransactionSignalEvents["doorClosedAfterLeftOpenOnPickup"] = 6] = "doorClosedAfterLeftOpenOnPickup";
    TransactionSignalEvents[TransactionSignalEvents["doorClosedAfterLeftOpenOnDelivery"] = 7] = "doorClosedAfterLeftOpenOnDelivery";
    TransactionSignalEvents[TransactionSignalEvents["tampered"] = 8] = "tampered";
    TransactionSignalEvents[TransactionSignalEvents["ackToStart"] = 9] = "ackToStart";
    TransactionSignalEvents[TransactionSignalEvents["doorRemainsOpenedOnPickup"] = 10] = "doorRemainsOpenedOnPickup";
    TransactionSignalEvents[TransactionSignalEvents["successOnCancelTransaction"] = 11] = "successOnCancelTransaction";
    TransactionSignalEvents[TransactionSignalEvents["errorOnCancelTransaction"] = 12] = "errorOnCancelTransaction";
    TransactionSignalEvents[TransactionSignalEvents["sucessOnResolveOpenedBoxTransaction"] = 13] = "sucessOnResolveOpenedBoxTransaction";
    TransactionSignalEvents[TransactionSignalEvents["errorOnResolveOpenedBoxTransaction"] = 14] = "errorOnResolveOpenedBoxTransaction";
    TransactionSignalEvents[TransactionSignalEvents["sucessOnRenewTransaction"] = 15] = "sucessOnRenewTransaction";
    TransactionSignalEvents[TransactionSignalEvents["errorOnRenewTransaction"] = 16] = "errorOnRenewTransaction";
    TransactionSignalEvents[TransactionSignalEvents["errorOnDoorOpenOnDelivery"] = 17] = "errorOnDoorOpenOnDelivery";
    TransactionSignalEvents[TransactionSignalEvents["canceledByCarteiro"] = 18] = "canceledByCarteiro";
    TransactionSignalEvents[TransactionSignalEvents["canceldByCondoManager"] = 19] = "canceldByCondoManager";
})(TransactionSignalEvents || (exports.TransactionSignalEvents = TransactionSignalEvents = {}));
var TransactionMode;
(function (TransactionMode) {
    TransactionMode["resident"] = "resident";
    TransactionMode["unit"] = "unit";
    TransactionMode["correiosUnit"] = "correiosUnit";
})(TransactionMode || (exports.TransactionMode = TransactionMode = {}));
var TransactionLabelsMode;
(function (TransactionLabelsMode) {
    TransactionLabelsMode["resident"] = "Por Nome";
    TransactionLabelsMode["unit"] = "Por Complemento";
    TransactionLabelsMode["correiosUnit"] = "Correios";
})(TransactionLabelsMode || (exports.TransactionLabelsMode = TransactionLabelsMode = {}));
var TransactionAttributes;
(function (TransactionAttributes) {
    TransactionAttributes["thermalBox"] = "thermalBox";
    TransactionAttributes["ifood"] = "ifood";
    TransactionAttributes["correios"] = "correios";
    TransactionAttributes["isHandi"] = "isHandi";
    TransactionAttributes["reservedBox"] = "reservedBox";
})(TransactionAttributes || (exports.TransactionAttributes = TransactionAttributes = {}));
var TransactionRpcResult;
(function (TransactionRpcResult) {
    TransactionRpcResult[TransactionRpcResult["success"] = 0] = "success";
    TransactionRpcResult[TransactionRpcResult["genericError"] = 1] = "genericError";
    TransactionRpcResult[TransactionRpcResult["invalidUser"] = 2] = "invalidUser";
    TransactionRpcResult[TransactionRpcResult["invalidUnit"] = 3] = "invalidUnit";
    TransactionRpcResult[TransactionRpcResult["invalidSerialNumber"] = 4] = "invalidSerialNumber";
    TransactionRpcResult[TransactionRpcResult["invalidModulockerSettings"] = 5] = "invalidModulockerSettings";
    TransactionRpcResult[TransactionRpcResult["previousCreated"] = 6] = "previousCreated";
    TransactionRpcResult[TransactionRpcResult["invalidSignalForState"] = 7] = "invalidSignalForState";
    TransactionRpcResult[TransactionRpcResult["invalidBackEndEventForState"] = 8] = "invalidBackEndEventForState";
    TransactionRpcResult[TransactionRpcResult["previousCreatedWithDifferentBox"] = 9] = "previousCreatedWithDifferentBox";
    TransactionRpcResult[TransactionRpcResult["exception"] = 10] = "exception";
    TransactionRpcResult[TransactionRpcResult["waitingAckToContinue"] = 11] = "waitingAckToContinue";
})(TransactionRpcResult || (exports.TransactionRpcResult = TransactionRpcResult = {}));
;
//# sourceMappingURL=ml-transaction-event.interface.js.map