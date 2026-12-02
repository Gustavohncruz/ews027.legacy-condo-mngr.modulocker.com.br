"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractAuditSession = extractAuditSession;
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
function extractAuditSession(request) {
    const user = request?.user;
    if (!user?.id || !user?.name)
        return null;
    return {
        userId: user.id,
        userName: user.name,
        userEmail: user.email ?? null,
        userRole: account_types_enum_1.AccountTypes[user.accountType] ?? null,
    };
}
//# sourceMappingURL=audit-session.extractor.js.map