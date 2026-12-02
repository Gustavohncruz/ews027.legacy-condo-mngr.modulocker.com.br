"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResidentOutboxState = void 0;
var ResidentOutboxState;
(function (ResidentOutboxState) {
    ResidentOutboxState["Rejected"] = "rejected";
    ResidentOutboxState["RejectedDuplicate"] = "rejected-duplicate";
    ResidentOutboxState["NotifyExhausted"] = "notify-exhausted";
    ResidentOutboxState["NotifiedUnacked"] = "notified-unacked";
    ResidentOutboxState["Waiting"] = "waiting";
})(ResidentOutboxState || (exports.ResidentOutboxState = ResidentOutboxState = {}));
//# sourceMappingURL=resident-outbox-failed.interface.js.map