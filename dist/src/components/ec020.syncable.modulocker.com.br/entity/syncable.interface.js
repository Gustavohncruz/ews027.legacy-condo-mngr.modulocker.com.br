"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableState = void 0;
var SyncableState;
(function (SyncableState) {
    SyncableState["NotSynched"] = "NotSynched";
    SyncableState["RunningSynch"] = "RunningSynch";
    SyncableState["ScheduledToRetry"] = "ScheduledToRetry";
    SyncableState["Synched"] = "Synched";
    SyncableState["Exhausted"] = "Exhausted";
})(SyncableState || (exports.SyncableState = SyncableState = {}));
//# sourceMappingURL=syncable.interface.js.map