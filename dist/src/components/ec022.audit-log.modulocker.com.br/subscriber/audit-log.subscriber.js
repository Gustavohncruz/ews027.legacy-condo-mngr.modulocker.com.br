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
var AuditLogSubscriber_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLogSubscriber = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const audit_log_constants_1 = require("../audit-log.constants");
const user_session_context_1 = require("../context/user-session.context");
const audit_diff_helper_1 = require("../helper/audit-diff.helper");
const audit_log_interface_1 = require("../interfaces/audit-log.interface");
const audit_log_producer_1 = require("../producer/audit-log.producer");
let AuditLogSubscriber = AuditLogSubscriber_1 = class AuditLogSubscriber {
    constructor(dataSource, config, registry, producer) {
        this.dataSource = dataSource;
        this.config = config;
        this.registry = registry;
        this.producer = producer;
        this.logger = new common_1.Logger(AuditLogSubscriber_1.name);
        dataSource.subscribers.push(this);
        this.logger.log(`AuditLogSubscriber registrado (${this.registry.size} entidade(s) auditadas, serviço=${this.config.serviceName})`);
    }
    async afterInsert(event) {
        const entry = this.resolveEntry(event.metadata.target);
        if (!entry || !entry.events.includes(audit_log_interface_1.AuditOperation.CREATE))
            return;
        if (!event.entity)
            return;
        const session = user_session_context_1.UserSessionContext.get();
        if (!session)
            return;
        const to = audit_diff_helper_1.AuditDiffHelper.project(event.entity, event.metadata.columns, entry.ignoreFields);
        await this.producer.publish(this.build({
            operation: audit_log_interface_1.AuditOperation.CREATE,
            entry,
            metadata: event.metadata,
            entity: event.entity,
            from: null,
            to,
            changed: null,
            session,
        }));
    }
    async afterUpdate(event) {
        const entry = this.resolveEntry(event.metadata.target);
        if (!entry || !entry.events.includes(audit_log_interface_1.AuditOperation.UPDATE))
            return;
        if (!event.entity || !event.databaseEntity)
            return;
        const session = user_session_context_1.UserSessionContext.get();
        if (!session)
            return;
        const updatedColumns = event.updatedColumns?.length
            ? event.updatedColumns
            : event.metadata.columns;
        const { from, to, changed } = audit_diff_helper_1.AuditDiffHelper.diff(event.databaseEntity, event.entity, updatedColumns, event.metadata.columns, entry.ignoreFields);
        if (Object.keys(changed).length === 0)
            return;
        await this.producer.publish(this.build({
            operation: audit_log_interface_1.AuditOperation.UPDATE,
            entry,
            metadata: event.metadata,
            entity: event.entity,
            from,
            to,
            changed,
            session,
        }));
    }
    async afterRemove(event) {
        const entry = this.resolveEntry(event.metadata.target);
        if (!entry || !entry.events.includes(audit_log_interface_1.AuditOperation.REMOVE))
            return;
        const target = event.databaseEntity ?? event.entity;
        if (!target)
            return;
        const session = user_session_context_1.UserSessionContext.get();
        if (!session)
            return;
        const from = audit_diff_helper_1.AuditDiffHelper.project(target, event.metadata.columns, entry.ignoreFields);
        await this.producer.publish(this.build({
            operation: audit_log_interface_1.AuditOperation.REMOVE,
            entry,
            metadata: event.metadata,
            entity: target,
            from,
            to: null,
            changed: null,
            session,
        }));
    }
    resolveEntry(target) {
        if (typeof target === 'function') {
            return this.registry.get(target);
        }
        for (const [fn, entry] of this.registry.entries()) {
            if (fn.name === target)
                return entry;
        }
        return undefined;
    }
    build(args) {
        const idField = args.entry.idField ?? 'id';
        const entityId = args.entity?.[idField] ?? null;
        return {
            operation: args.operation,
            serviceName: this.config.serviceName,
            entity: args.entry.entityName ?? args.metadata.name,
            entityId: entityId != null ? String(entityId) : null,
            userId: args.session.userId,
            userName: args.session.userName,
            userEmail: args.session.userEmail ?? null,
            userRole: args.session.userRole ?? null,
            from: args.from,
            to: args.to,
            changed: args.changed,
            occurredAt: new Date().toISOString(),
            description: args.entry.description ?? null,
            httpMethod: null,
            httpPath: null,
            requestBody: null,
            responseStatus: null,
        };
    }
};
exports.AuditLogSubscriber = AuditLogSubscriber;
exports.AuditLogSubscriber = AuditLogSubscriber = AuditLogSubscriber_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)()),
    __param(1, (0, common_1.Inject)(audit_log_constants_1.AUDIT_LOG_MODULE_CONFIG)),
    __param(2, (0, common_1.Inject)(audit_log_constants_1.AUDIT_LOG_ENTITY_REGISTRY)),
    __metadata("design:paramtypes", [typeorm_2.DataSource, Object, Map,
        audit_log_producer_1.AuditLogProducer])
], AuditLogSubscriber);
//# sourceMappingURL=audit-log.subscriber.js.map