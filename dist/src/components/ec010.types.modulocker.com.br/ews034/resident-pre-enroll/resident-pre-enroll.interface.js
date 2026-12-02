"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResidentPreEnrollSyncState = exports.ResidentPreEnrollAckState = void 0;
var ResidentPreEnrollAckState;
(function (ResidentPreEnrollAckState) {
    ResidentPreEnrollAckState["Acked"] = "acked";
    ResidentPreEnrollAckState["NotAcked"] = "notAcked";
    ResidentPreEnrollAckState["Waiting"] = "waiting";
})(ResidentPreEnrollAckState || (exports.ResidentPreEnrollAckState = ResidentPreEnrollAckState = {}));
var ResidentPreEnrollSyncState;
(function (ResidentPreEnrollSyncState) {
    ResidentPreEnrollSyncState["Pending"] = "pending";
    ResidentPreEnrollSyncState["Sent"] = "sent";
    ResidentPreEnrollSyncState["Failed"] = "failed";
    ResidentPreEnrollSyncState["Exhausted"] = "exhausted";
})(ResidentPreEnrollSyncState || (exports.ResidentPreEnrollSyncState = ResidentPreEnrollSyncState = {}));
//# sourceMappingURL=resident-pre-enroll.interface.js.map