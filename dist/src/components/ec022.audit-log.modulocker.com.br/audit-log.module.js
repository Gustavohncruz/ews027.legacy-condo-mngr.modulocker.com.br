"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AuditLogProducerModule_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLogProducerModule = void 0;
const nestjs_rabbitmq_1 = require("@golevelup/nestjs-rabbitmq");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const audit_log_constants_1 = require("./audit-log.constants");
const audit_context_interceptor_1 = require("./interceptor/audit-context.interceptor");
const audit_http_interceptor_1 = require("./interceptor/audit-http.interceptor");
const audit_log_producer_1 = require("./producer/audit-log.producer");
const audit_log_subscriber_1 = require("./subscriber/audit-log.subscriber");
let AuditLogProducerModule = AuditLogProducerModule_1 = class AuditLogProducerModule {
    static forRoot(config) {
        const registry = AuditLogProducerModule_1.buildRegistry(config.entities);
        const exchange = config.rabbit?.exchange ?? audit_log_constants_1.DEFAULT_AUDIT_LOG_EXCHANGE;
        const connectionName = config.rabbit?.connectionName ?? audit_log_constants_1.DEFAULT_AUDIT_LOG_CONNECTION;
        const uri = config.rabbit?.uri ?? AuditLogProducerModule_1.resolveUri();
        const dataSourceToken = config.dataSourceName
            ? (0, typeorm_1.getDataSourceToken)(config.dataSourceName)
            : (0, typeorm_1.getDataSourceToken)();
        const providers = [
            { provide: audit_log_constants_1.AUDIT_LOG_MODULE_CONFIG, useValue: config },
            { provide: audit_log_constants_1.AUDIT_LOG_ENTITY_REGISTRY, useValue: registry },
            audit_log_producer_1.AuditLogProducer,
            {
                provide: audit_log_subscriber_1.AuditLogSubscriber,
                useFactory: (dataSource, moduleConfig, entityRegistry, producer) => new audit_log_subscriber_1.AuditLogSubscriber(dataSource, moduleConfig, entityRegistry, producer),
                inject: [
                    dataSourceToken,
                    audit_log_constants_1.AUDIT_LOG_MODULE_CONFIG,
                    audit_log_constants_1.AUDIT_LOG_ENTITY_REGISTRY,
                    audit_log_producer_1.AuditLogProducer,
                ],
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: audit_context_interceptor_1.AuditContextInterceptor,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: audit_http_interceptor_1.AuditHttpInterceptor,
            },
        ];
        const rabbitConfig = {
            name: connectionName,
            uri,
            exchanges: [
                { name: exchange, type: 'topic' },
            ],
            connectionInitOptions: { wait: true, timeout: 60000 },
            enableDirectReplyTo: false,
        };
        const rabbitModule = nestjs_rabbitmq_1.RabbitMQModule.forRoot.length >= 2
            ? nestjs_rabbitmq_1.RabbitMQModule.forRoot(nestjs_rabbitmq_1.RabbitMQModule, rabbitConfig)
            : nestjs_rabbitmq_1.RabbitMQModule.forRoot(rabbitConfig);
        return {
            module: AuditLogProducerModule_1,
            imports: [rabbitModule],
            providers,
            exports: [audit_log_producer_1.AuditLogProducer],
        };
    }
    static buildRegistry(entries) {
        const map = new Map();
        for (const entry of entries ?? []) {
            if (!entry?.entity)
                continue;
            map.set(entry.entity, entry);
        }
        return map;
    }
    static resolveUri() {
        const user = process.env.RABBIT_USER;
        const password = process.env.RABBIT_PASSWORD;
        const host = process.env.RABBIT_HOST;
        const port = process.env.RABBIT_PORT;
        return `amqp://${user}:${password}@${host}:${port}`;
    }
};
exports.AuditLogProducerModule = AuditLogProducerModule;
exports.AuditLogProducerModule = AuditLogProducerModule = AuditLogProducerModule_1 = __decorate([
    (0, common_1.Module)({})
], AuditLogProducerModule);
//# sourceMappingURL=audit-log.module.js.map