import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import {
    AUDIT_LOG_MODULE_CONFIG,
    DEFAULT_AUDIT_LOG_EXCHANGE,
} from '../audit-log.constants';
import { AuditLogModuleConfig } from '../interfaces/audit-log.config';
import { IAuditLog } from '../interfaces/audit-log.interface';

@Injectable()
export class AuditLogProducer {

    private readonly logger = new Logger(AuditLogProducer.name);

    constructor(
        @Inject(AUDIT_LOG_MODULE_CONFIG)
        private readonly config: AuditLogModuleConfig,
        @Optional()
        private readonly amqp: AmqpConnection,
    ) { }

    async publish(payload: IAuditLog): Promise<void> {

        if (!this.amqp) {
            this.logger.warn(
                'AmqpConnection não disponível — audit log descartado',
            );
            return;
        }

        const exchange = this.config.rabbit?.exchange ?? DEFAULT_AUDIT_LOG_EXCHANGE;
        const routingKey = this.buildRoutingKey(payload);

        try {
            await this.amqp.publish(exchange, routingKey, payload, {
                persistent: true,
                contentType: 'application/json',
            });
        } catch (err) {
            this.logger.error(
                `Falha ao publicar audit log [${routingKey}]: ${err?.message ?? err}`,
            );
        }
    }

    private buildRoutingKey(payload: IAuditLog): string {
        const service = this.sanitize(payload.serviceName);
        const entity = this.sanitize(payload.entity);
        const op = payload.operation.toLowerCase();
        return `audit.${service}.${entity}.${op}`;
    }

    private sanitize(value: string): string {
        return (value ?? 'unknown')
            .toString()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'unknown';
    }
}
