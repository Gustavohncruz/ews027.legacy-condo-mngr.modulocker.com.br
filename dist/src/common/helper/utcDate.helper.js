"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUtcDate = getUtcDate;
function getUtcDate() {
    const now = new Date();
    return new Date(now.getTime() + (now.getTimezoneOffset() * 60000));
}
//# sourceMappingURL=utcDate.helper.js.map