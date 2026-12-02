import { DataSource, EntitySubscriberInterface, InsertEvent, RemoveEvent, UpdateEvent } from 'typeorm';
import { AuditLogModuleConfig, AuditableEntry } from '../interfaces/audit-log.config';
import { AuditLogProducer } from '../producer/audit-log.producer';
export declare class AuditLogSubscriber implements EntitySubscriberInterface {
    private readonly dataSource;
    private readonly config;
    private readonly registry;
    private readonly producer;
    private readonly logger;
    constructor(dataSource: DataSource, config: AuditLogModuleConfig, registry: Map<Function, AuditableEntry>, producer: AuditLogProducer);
    afterInsert(event: InsertEvent<any>): Promise<void>;
    afterUpdate(event: UpdateEvent<any>): Promise<void>;
    afterRemove(event: RemoveEvent<any>): Promise<void>;
    private resolveEntry;
    private build;
}
