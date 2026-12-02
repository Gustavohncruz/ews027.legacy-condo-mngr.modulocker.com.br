"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserSessionContext = void 0;
const async_hooks_1 = require("async_hooks");
class UserSessionContext {
    static run(session, fn) {
        return this.storage.run(session, fn);
    }
    static get() {
        return this.storage.getStore() ?? null;
    }
    static has() {
        return this.storage.getStore() !== undefined;
    }
}
exports.UserSessionContext = UserSessionContext;
UserSessionContext.storage = new async_hooks_1.AsyncLocalStorage();
//# sourceMappingURL=user-session.context.js.map