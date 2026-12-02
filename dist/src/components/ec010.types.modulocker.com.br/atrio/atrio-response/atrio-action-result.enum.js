"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AtrioActionResult = void 0;
var AtrioActionResult;
(function (AtrioActionResult) {
    AtrioActionResult[AtrioActionResult["Ok"] = 0] = "Ok";
    AtrioActionResult[AtrioActionResult["InvalidJson"] = 1] = "InvalidJson";
    AtrioActionResult[AtrioActionResult["InvalidTid"] = 2] = "InvalidTid";
    AtrioActionResult[AtrioActionResult["InvalidArgs"] = 3] = "InvalidArgs";
    AtrioActionResult[AtrioActionResult["Disabled"] = 4] = "Disabled";
    AtrioActionResult[AtrioActionResult["Timeout"] = 5] = "Timeout";
    AtrioActionResult[AtrioActionResult["Exception"] = 6] = "Exception";
    AtrioActionResult[AtrioActionResult["NoResponseFromDevice"] = 7] = "NoResponseFromDevice";
    AtrioActionResult[AtrioActionResult["NotConnected"] = 8] = "NotConnected";
})(AtrioActionResult || (exports.AtrioActionResult = AtrioActionResult = {}));
;
//# sourceMappingURL=atrio-action-result.enum.js.map