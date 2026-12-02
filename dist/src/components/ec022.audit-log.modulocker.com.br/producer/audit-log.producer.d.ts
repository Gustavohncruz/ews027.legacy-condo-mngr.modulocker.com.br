import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { AuditLogModuleConfig } from '../interfaces/audit-log.config';
import { IAuditLog } from '../interfaces/audit-log.interface';
export declare class AuditLogProducer {
    private readonly config;
    private readonly amqp;
    private readonly logger;
    constructor(config: AuditLogModuleConfig, amqp: AmqpConnection);
    publish(payload: IAuditLog): Promise<void>;
    private buildRoutingKey;
    private sanitize;
}
