import { AuditOperation } from './audit-log.interface';
import { ISessionSnapshot } from './session-snapshot.interface';
export interface AuditableEntry {
    entity: Function;
    events: AuditOperation[];
    ignoreFields?: string[];
    entityName?: string;
    idField?: string;
    description?: string;
}
export interface AuditLogRabbitConfig {
    uri?: string;
    exchange?: string;
    connectionName?: string;
}
export interface AuditLogModuleConfig {
    serviceName: string;
    entities: AuditableEntry[];
    rabbit?: AuditLogRabbitConfig;
    extractSession?: (request: any) => ISessionSnapshot | null;
    dataSourceName?: string;
}
