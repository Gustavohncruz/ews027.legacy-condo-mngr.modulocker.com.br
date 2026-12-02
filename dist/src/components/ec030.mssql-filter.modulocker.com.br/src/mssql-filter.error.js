"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MssqlFilterError = void 0;
class MssqlFilterError extends Error {
    constructor(message) {
        super(message);
        this.name = 'MssqlFilterError';
    }
}
exports.MssqlFilterError = MssqlFilterError;
//# sourceMappingURL=mssql-filter.error.js.map