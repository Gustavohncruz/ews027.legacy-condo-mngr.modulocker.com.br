"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoLevelUpMessageBusModule = void 0;
const nestjs_rabbitmq_1 = require("@golevelup/nestjs-rabbitmq");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
const message_bus_service_1 = require("./message-bus.service");
const queues_1 = require("../../constants/queues");
const rabbit_connection_1 = require("../../constants/rabbit-connection");
let GoLevelUpMessageBusModule = class GoLevelUpMessageBusModule {
};
exports.GoLevelUpMessageBusModule = GoLevelUpMessageBusModule;
exports.GoLevelUpMessageBusModule = GoLevelUpMessageBusModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            nestjs_rabbitmq_1.RabbitMQModule.forRootAsync(nestjs_rabbitmq_1.RabbitMQModule, {
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const user = configService.get('RABBIT_USER');
                    const password = configService.get('RABBIT_PASSWORD');
                    const host = configService.get('RABBIT_HOST');
                    const port = configService.get('RABBIT_PORT');
                    common_1.Logger.debug("Iniciando message-bus broker: " + host + ":" + port);
                    return {
                        exchanges: [
                            { name: queues_1.QueueNames.legacyModulockerExchange, type: 'direct', createExchangeIfNotExists: true },
                            { name: queues_1.QueueNames.legacyModulockerGetSettingExchange, type: 'direct', createExchangeIfNotExists: true },
                            { name: queues_1.QueueNames.legacy_integrator_user_sync_exchange, type: 'direct', createExchangeIfNotExists: true },
                        ],
                        queues: [
                            {
                                name: queues_1.QueueNames.legacy_integrator_user_sync_queue,
                                options: { durable: true },
                                exchange: queues_1.QueueNames.legacy_integrator_user_sync_exchange,
                                routingKey: queues_1.QueueNames.legacy_integrator_user_sync_routing_key,
                                createQueueIfNotExists: true
                            }
                        ],
                        enableDirectReplyTo: true,
                        uri: `amqp://${user}:${password}@${host}:${port}`,
                        connectionInitOptions: { wait: true, timeout: 60000 },
                        connectionManagerOptions: rabbit_connection_1.rabbitConnectionManagerOptions,
                        defaultRpcErrorHandler: rabbit_connection_1.rabbitRpcErrorHandler,
                        name: 'broker-services',
                    };
                },
            }),
        ],
        providers: [
            message_bus_service_1.MessabusService,
            {
                provide: 'AMQP_CONNECTION_SERVICES',
                useFactory: (connection, configService) => {
                    const user = configService.get('RABBIT_USER');
                    const password = configService.get('RABBIT_PASSWORD');
                    const host = configService.get('RABBIT_HOST');
                    const port = configService.get('RABBIT_PORT');
                    if (!user || !password || !host || !port) {
                        throw new Error('Missing necessary RabbitMQ environment variables');
                    }
                    return nestjs_rabbitmq_1.RabbitMQModule.AmqpConnectionFactory({
                        uri: `amqp://${user}:${password}@${host}:${port}`,
                        connectionInitOptions: {
                            wait: true,
                            timeout: 60000,
                        },
                        connectionManagerOptions: rabbit_connection_1.rabbitConnectionManagerOptions,
                    });
                },
                inject: [nestjs_rabbitmq_1.AmqpConnection, config_1.ConfigService],
            },
        ],
        exports: [
            message_bus_service_1.MessabusService, nestjs_rabbitmq_1.RabbitMQModule
        ]
    })
], GoLevelUpMessageBusModule);
//# sourceMappingURL=message-bus.module.js.map