"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResidentSynchState = void 0;
var ResidentSynchState;
(function (ResidentSynchState) {
    ResidentSynchState[ResidentSynchState["synched"] = 0] = "synched";
    ResidentSynchState[ResidentSynchState["trySynch"] = 1] = "trySynch";
    ResidentSynchState[ResidentSynchState["waitingToRetry"] = 2] = "waitingToRetry";
    ResidentSynchState[ResidentSynchState["notifiedModulocker"] = 3] = "notifiedModulocker";
    ResidentSynchState[ResidentSynchState["errorOnSync"] = 4] = "errorOnSync";
})(ResidentSynchState || (exports.ResidentSynchState = ResidentSynchState = {}));
//# sourceMappingURL=modulocker-resident.interface.js.map