"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditHttp = void 0;
const common_1 = require("@nestjs/common");
const audit_log_constants_1 = require("../audit-log.constants");
const AuditHttp = (options) => (0, common_1.SetMetadata)(audit_log_constants_1.AUDIT_HTTP_META, options);
exports.AuditHttp = AuditHttp;
//# sourceMappingURL=audit-http.decorator.js.map