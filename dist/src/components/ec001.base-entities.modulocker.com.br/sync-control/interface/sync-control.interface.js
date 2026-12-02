"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncWorkerState = void 0;
var SyncWorkerState;
(function (SyncWorkerState) {
    SyncWorkerState[SyncWorkerState["notSynched"] = 0] = "notSynched";
    SyncWorkerState[SyncWorkerState["synched"] = 1] = "synched";
    SyncWorkerState[SyncWorkerState["error"] = 2] = "error";
    SyncWorkerState[SyncWorkerState["waitingForSynch"] = 3] = "waitingForSynch";
})(SyncWorkerState || (exports.SyncWorkerState = SyncWorkerState = {}));
//# sourceMappingURL=sync-control.interface.js.map