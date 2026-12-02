import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import {
    DataSource,
    EntitySubscriberInterface,
    InsertEvent,
    RemoveEvent,
    UpdateEvent,
} from 'typeorm';
import {
    AUDIT_LOG_ENTITY_REGISTRY,
    AUDIT_LOG_MODULE_CONFIG,
} from '../audit-log.constants';
import { UserSessionContext } from '../context/user-session.context';
import { AuditDiffHelper } from '../helper/audit-diff.helper';
import {
    AuditLogModuleConfig,
    AuditableEntry,
} from '../interfaces/audit-log.config';
import {
    AuditOperation,
    IAuditLog,
} from '../interfaces/audit-log.interface';
import { AuditLogProducer } from '../producer/audit-log.producer';

@Injectable()
export class AuditLogSubscriber implements EntitySubscriberInterface {

    private readonly logger = new Logger(AuditLogSubscriber.name);

    constructor(
        @InjectDataSource()
        private readonly dataSource: DataSource,
        @Inject(AUDIT_LOG_MODULE_CONFIG)
        private readonly config: AuditLogModuleConfig,
        @Inject(AUDIT_LOG_ENTITY_REGISTRY)
        private readonly registry: Map<Function, AuditableEntry>,
        private readonly producer: AuditLogProducer,
    ) {
        dataSource.subscribers.push(this);
        this.logger.log(
            `AuditLogSubscriber registrado (${this.registry.size} entidade(s) auditadas, serviço=${this.config.serviceName})`,
        );
    }

    async afterInsert(event: InsertEvent<any>): Promise<void> {

        const entry = this.resolveEntry(event.metadata.target);
        if (!entry || !entry.events.includes(AuditOperation.CREATE)) return;
        if (!event.entity) return;

        const session = UserSessionContext.get();
        if (!session) return;

        const to = AuditDiffHelper.project(
            event.entity,
            event.metadata.columns,
            entry.ignoreFields,
        );

        await this.producer.publish(this.build({
            operation: AuditOperation.CREATE,
            entry,
            metadata: event.metadata,
            entity: event.entity,
            from: null,
            to,
            changed: null,
            session,
        }));
    }

    async afterUpdate(event: UpdateEvent<any>): Promise<void> {

        const entry = this.resolveEntry(event.metadata.target);
        if (!entry || !entry.events.includes(AuditOperation.UPDATE)) return;
        if (!event.entity || !event.databaseEntity) return;

        const session = UserSessionContext.get();
        if (!session) return;

        const updatedColumns = event.updatedColumns?.length
            ? event.updatedColumns
            : event.metadata.columns;

        const { from, to, changed } = AuditDiffHelper.diff(
            event.databaseEntity,
            event.entity,
            updatedColumns,
            event.metadata.columns,
            entry.ignoreFields,
        );

        if (Object.keys(changed).length === 0) return;

        await this.producer.publish(this.build({
            operation: AuditOperation.UPDATE,
            entry,
            metadata: event.metadata,
            entity: event.entity,
            from,
            to,
            changed,
            session,
        }));
    }

    async afterRemove(event: RemoveEvent<any>): Promise<void> {

        const entry = this.resolveEntry(event.metadata.target);
        if (!entry || !entry.events.includes(AuditOperation.REMOVE)) return;

        const target = event.databaseEntity ?? event.entity;
        if (!target) return;

        const session = UserSessionContext.get();
        if (!session) return;

        const from = AuditDiffHelper.project(
            target,
            event.metadata.columns,
            entry.ignoreFields,
        );

        await this.producer.publish(this.build({
            operation: AuditOperation.REMOVE,
            entry,
            metadata: event.metadata,
            entity: target,
            from,
            to: null,
            changed: null,
            session,
        }));
    }

    private resolveEntry(target: Function | string): AuditableEntry | undefined {
        if (typeof target === 'function') {
            return this.registry.get(target);
        }
        for (const [fn, entry] of this.registry.entries()) {
            if (fn.name === target) return entry;
        }
        return undefined;
    }

    private build(args: {
        operation: AuditOperation;
        entry: AuditableEntry;
        metadata: any;
        entity: any;
        from: Record<string, any> | null;
        to: Record<string, any> | null;
        changed: Record<string, any> | null;
        session: { userId: string; userName: string; userEmail?: string | null; userRole?: string | null };
    }): IAuditLog {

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
}
