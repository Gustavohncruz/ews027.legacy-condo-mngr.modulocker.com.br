import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { DynamicModule, Module, Provider } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { getDataSourceToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
    AUDIT_LOG_ENTITY_REGISTRY,
    AUDIT_LOG_MODULE_CONFIG,
    DEFAULT_AUDIT_LOG_CONNECTION,
    DEFAULT_AUDIT_LOG_EXCHANGE,
} from './audit-log.constants';
import { AuditContextInterceptor } from './interceptor/audit-context.interceptor';
import { AuditHttpInterceptor } from './interceptor/audit-http.interceptor';
import {
    AuditLogModuleConfig,
    AuditableEntry,
} from './interfaces/audit-log.config';
import { AuditLogProducer } from './producer/audit-log.producer';
import { AuditLogSubscriber } from './subscriber/audit-log.subscriber';

@Module({})
export class AuditLogProducerModule {

    static forRoot(config: AuditLogModuleConfig): DynamicModule {

        const registry = AuditLogProducerModule.buildRegistry(config.entities);
        const exchange = config.rabbit?.exchange ?? DEFAULT_AUDIT_LOG_EXCHANGE;
        const connectionName =
            config.rabbit?.connectionName ?? DEFAULT_AUDIT_LOG_CONNECTION;
        const uri = config.rabbit?.uri ?? AuditLogProducerModule.resolveUri();

        /**
         * O subscriber se registra na conexao que o servico disser.
         *
         * Vem por fabrica, e nao pela classe, porque o `@InjectDataSource()` do
         * construtor resolve sempre o token da conexao **padrao** — e servico
         * que registra a sua com nome, sem declarar nenhuma padrao, nao tem esse
         * token. A fabrica escolhe o token antes de construir.
         */
        const dataSourceToken = config.dataSourceName
            ? getDataSourceToken(config.dataSourceName)
            : getDataSourceToken();

        const providers: Provider[] = [
            { provide: AUDIT_LOG_MODULE_CONFIG, useValue: config },
            { provide: AUDIT_LOG_ENTITY_REGISTRY, useValue: registry },
            AuditLogProducer,
            {
                provide: AuditLogSubscriber,
                useFactory: (
                    dataSource: DataSource,
                    moduleConfig: AuditLogModuleConfig,
                    entityRegistry: Map<Function, AuditableEntry>,
                    producer: AuditLogProducer,
                ) => new AuditLogSubscriber(dataSource, moduleConfig, entityRegistry, producer),
                inject: [
                    dataSourceToken,
                    AUDIT_LOG_MODULE_CONFIG,
                    AUDIT_LOG_ENTITY_REGISTRY,
                    AuditLogProducer,
                ],
            },
            {
                provide: APP_INTERCEPTOR,
                useClass: AuditContextInterceptor,
            },
            {
                provide: APP_INTERCEPTOR,
                useClass: AuditHttpInterceptor,
            },
        ];

        const rabbitConfig: any = {
            name: connectionName,
            uri,
            exchanges: [
                { name: exchange, type: 'topic' },
            ],
            connectionInitOptions: { wait: true, timeout: 60000 },
            enableDirectReplyTo: false,
        };

        const rabbitModule: DynamicModule = (RabbitMQModule.forRoot as any).length >= 2
            ? (RabbitMQModule.forRoot as any)(RabbitMQModule, rabbitConfig)
            : (RabbitMQModule as any).forRoot(rabbitConfig);

        return {
            module: AuditLogProducerModule,
            imports: [rabbitModule],
            providers,
            exports: [AuditLogProducer],
        };
    }

    private static buildRegistry(entries: AuditableEntry[]): Map<Function, AuditableEntry> {
        const map = new Map<Function, AuditableEntry>();
        for (const entry of entries ?? []) {
            if (!entry?.entity) continue;
            map.set(entry.entity, entry);
        }
        return map;
    }

    private static resolveUri(): string {
        const user = process.env.RABBIT_USER;
        const password = process.env.RABBIT_PASSWORD;
        const host = process.env.RABBIT_HOST;
        const port = process.env.RABBIT_PORT;
        return `amqp://${user}:${password}@${host}:${port}`;
    }
}
