"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerDispatchTracker = void 0;
const async_hooks_1 = require("async_hooks");
class ModulockerDispatchTracker {
    static run(dispatches, operation) {
        return this.storage.run(dispatches, operation);
    }
    static record(dispatch) {
        if (!Number.isInteger(dispatch.idTaskTray) || dispatch.idTaskTray <= 0)
            return;
        this.storage.getStore()?.push(dispatch);
    }
}
exports.ModulockerDispatchTracker = ModulockerDispatchTracker;
ModulockerDispatchTracker.storage = new async_hooks_1.AsyncLocalStorage();
//# sourceMappingURL=modulocker-dispatch-tracker.js.map