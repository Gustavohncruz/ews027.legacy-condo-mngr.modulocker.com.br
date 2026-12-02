"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OtaStepName = void 0;
var OtaStepName;
(function (OtaStepName) {
    OtaStepName["started"] = "STARTED";
    OtaStepName["restarted"] = "RESTARTED";
    OtaStepName["downloadStart"] = "DOWNLOAD_START";
    OtaStepName["downloadProgress"] = "DOWNLOAD_PROGRESS";
    OtaStepName["downloadError"] = "DOWNLOAD_ERROR";
    OtaStepName["downloadFinished"] = "DOWNLOAD_FINISHED";
    OtaStepName["checksumVerifiedOk"] = "CHECKSUM_VERIFIED_OK";
    OtaStepName["checksumError"] = "CHECKSUM_ERROR";
    OtaStepName["startInstall"] = "START_INSTALL";
    OtaStepName["installProgress"] = "INSTALL_PROGRESS";
    OtaStepName["willReboot"] = "WILL_REBOOT";
    OtaStepName["applied"] = "APPLIED";
    OtaStepName["success"] = "SUCCESS";
    OtaStepName["error"] = "ERROR";
})(OtaStepName || (exports.OtaStepName = OtaStepName = {}));
//# sourceMappingURL=ota-step-name.enum.js.map