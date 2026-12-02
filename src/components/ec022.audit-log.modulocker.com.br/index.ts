export { AuditLogProducerModule } from './audit-log.module';

export {
    AUDIT_HTTP_META,
    AUDIT_LOG_ENTITY_REGISTRY,
    AUDIT_LOG_MODULE_CONFIG,
    DEFAULT_AUDIT_LOG_CONNECTION,
    DEFAULT_AUDIT_LOG_EXCHANGE,
} from './audit-log.constants';

export {
    AuditOperation,
    IAuditLog,
} from './interfaces/audit-log.interface';
export { ISessionSnapshot } from './interfaces/session-snapshot.interface';
export {
    AuditableEntry,
    AuditLogModuleConfig,
    AuditLogRabbitConfig,
} from './interfaces/audit-log.config';

export { UserSessionContext } from './context/user-session.context';
export { AuditContextInterceptor } from './interceptor/audit-context.interceptor';
export { AuditHttpInterceptor } from './interceptor/audit-http.interceptor';
export { AuditLogSubscriber } from './subscriber/audit-log.subscriber';
export { AuditLogProducer } from './producer/audit-log.producer';
export {
    AuditHttp,
    AuditHttpOptions,
    AuditHttpDescription,
    AuditHttpEntityIdResolver,
} from './decorator/audit-http.decorator';
