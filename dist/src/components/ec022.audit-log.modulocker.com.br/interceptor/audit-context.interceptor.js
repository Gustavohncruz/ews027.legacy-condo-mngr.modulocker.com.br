"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditContextInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const audit_log_constants_1 = require("../audit-log.constants");
const user_session_context_1 = require("../context/user-session.context");
let AuditContextInterceptor = class AuditContextInterceptor {
    constructor(config) {
        this.config = config;
    }
    intercept(context, next) {
        if (context.getType() !== 'http') {
            return next.handle();
        }
        const request = context.switchToHttp().getRequest();
        const session = this.resolveSession(request);
        if (!session) {
            return next.handle();
        }
        return new rxjs_1.Observable((observer) => {
            user_session_context_1.UserSessionContext.run(session, () => {
                next.handle().subscribe({
                    next: (value) => observer.next(value),
                    error: (err) => observer.error(err),
                    complete: () => observer.complete(),
                });
            });
        });
    }
    resolveSession(request) {
        if (this.config.extractSession) {
            return this.config.extractSession(request);
        }
        const raw = request?.['user-session'] ??
            request?.user ??
            request?.session?.user ??
            null;
        if (!raw)
            return null;
        const userId = raw.userId ?? raw.id ?? raw.sub ?? null;
        const userName = raw.userName ?? raw.name ?? raw.username ?? null;
        if (!userId || !userName)
            return null;
        return {
            userId: String(userId),
            userName: String(userName),
            userEmail: raw.userEmail ?? raw.email ?? null,
            userRole: raw.userRole ?? raw.role ?? raw.accountType ?? null,
        };
    }
};
exports.AuditContextInterceptor = AuditContextInterceptor;
exports.AuditContextInterceptor = AuditContextInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(audit_log_constants_1.AUDIT_LOG_MODULE_CONFIG)),
    __metadata("design:paramtypes", [Object])
], AuditContextInterceptor);
//# sourceMappingURL=audit-context.interceptor.js.map