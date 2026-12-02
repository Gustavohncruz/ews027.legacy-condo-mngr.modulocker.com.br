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
var AuditHttpInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditHttpInterceptor = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
const audit_log_constants_1 = require("../audit-log.constants");
const user_session_context_1 = require("../context/user-session.context");
const audit_log_producer_1 = require("../producer/audit-log.producer");
let AuditHttpInterceptor = AuditHttpInterceptor_1 = class AuditHttpInterceptor {
    constructor(reflector, config, producer) {
        this.reflector = reflector;
        this.config = config;
        this.producer = producer;
        this.logger = new common_1.Logger(AuditHttpInterceptor_1.name);
    }
    intercept(context, next) {
        if (context.getType() !== 'http')
            return next.handle();
        const options = this.reflector.get(audit_log_constants_1.AUDIT_HTTP_META, context.getHandler());
        if (!options)
            return next.handle();
        const request = context.switchToHttp().getRequest();
        return next.handle().pipe((0, operators_1.tap)((response) => this.emit(options, request, response, null)), (0, operators_1.catchError)((err) => {
            this.emit(options, request, null, err);
            return (0, rxjs_1.throwError)(() => err);
        }));
    }
    emit(options, request, response, error) {
        const session = user_session_context_1.UserSessionContext.get();
        if (!session)
            return;
        const description = this.resolveDescription(options.description, request, response);
        const entityId = this.resolveEntityId(options.entityIdFrom, request, response);
        const requestBody = this.sanitize(request?.body, options.ignoreFields);
        const responseStatus = error
            ? (error?.status ?? 500)
            : (request?.res?.statusCode ?? null);
        const payload = {
            operation: options.operation,
            serviceName: this.config.serviceName,
            entity: options.entity,
            entityId: entityId ?? null,
            userId: session.userId,
            userName: session.userName,
            userEmail: session.userEmail ?? null,
            userRole: session.userRole ?? null,
            from: null,
            to: options.captureResponse && !error ? this.toRecord(response) : null,
            changed: null,
            occurredAt: new Date().toISOString(),
            description,
            httpMethod: request?.method ?? null,
            httpPath: this.resolvePath(request),
            requestBody,
            responseStatus,
        };
        this.producer.publish(payload).catch((err) => {
            this.logger.error(`Falha ao publicar audit HTTP [${options.entity}/${options.operation}]: ${err?.message ?? err}`);
        });
    }
    resolveDescription(description, request, response) {
        if (typeof description === 'function') {
            try {
                return description(request, response) ?? '';
            }
            catch (err) {
                this.logger.warn(`Falha ao resolver description dinâmica: ${err?.message ?? err}`);
                return '';
            }
        }
        return description ?? '';
    }
    resolveEntityId(resolver, request, response) {
        if (!resolver)
            return null;
        if (typeof resolver === 'function') {
            try {
                const value = resolver(request, response);
                return value != null ? String(value) : null;
            }
            catch (err) {
                this.logger.warn(`Falha ao resolver entityIdFrom: ${err?.message ?? err}`);
                return null;
            }
        }
        const value = this.readPath(request, resolver);
        return value != null ? String(value) : null;
    }
    resolvePath(request) {
        return request?.originalUrl ?? request?.url ?? request?.route?.path ?? null;
    }
    sanitize(body, ignoreFields) {
        if (body == null)
            return null;
        if (typeof body !== 'object')
            return { value: body };
        const ignore = new Set(ignoreFields ?? []);
        const out = {};
        for (const key of Object.keys(body)) {
            if (ignore.has(key))
                continue;
            out[key] = body[key];
        }
        return out;
    }
    toRecord(value) {
        if (value == null)
            return null;
        if (typeof value !== 'object')
            return { value };
        return value;
    }
    readPath(source, path) {
        if (!source || !path)
            return undefined;
        return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), source);
    }
};
exports.AuditHttpInterceptor = AuditHttpInterceptor;
exports.AuditHttpInterceptor = AuditHttpInterceptor = AuditHttpInterceptor_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(audit_log_constants_1.AUDIT_LOG_MODULE_CONFIG)),
    __metadata("design:paramtypes", [core_1.Reflector, Object, audit_log_producer_1.AuditLogProducer])
], AuditHttpInterceptor);
//# sourceMappingURL=audit-http.interceptor.js.map