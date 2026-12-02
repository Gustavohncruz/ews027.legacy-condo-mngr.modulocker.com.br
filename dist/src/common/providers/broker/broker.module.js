"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrokerModule = void 0;
const nestjs_rabbitmq_1 = require("@golevelup/nestjs-rabbitmq");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const broker_service_1 = require("./broker.service");
const rabbit_connection_1 = require("../../constants/rabbit-connection");
let BrokerModule = class BrokerModule {
};
exports.BrokerModule = BrokerModule;
exports.BrokerModule = BrokerModule = __decorate([
    (0, common_1.Module)({
        imports: [],
        providers: [
            {
                provide: 'AMQP_CONNECTION_DEVICES',
                inject: [config_1.ConfigService],
                useFactory: async (configService) => {
                    const user = configService.get('RABBIT_HW_USER');
                    const password = configService.get('RABBIT_HW_PASSWORD');
                    const host = configService.get('RABBIT_HW_HOST');
                    const port = configService.get('RABBIT_HW_PORT');
                    if (!user || !password || !host || !port) {
                        throw new Error('Missing necessary RabbitMQ HW variables for connection factory');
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
            },
            {
                provide: 'AMQP_CONNECTION_SERVICES',
                inject: [config_1.ConfigService],
                useFactory: async (configService) => {
                    const user = configService.get('RABBIT_USER') || configService.get('RABBIT_HW_USER');
                    const password = configService.get('RABBIT_PASSWORD') || configService.get('RABBIT_HW_PASSWORD');
                    const host = configService.get('RABBIT_HOST') || configService.get('RABBIT_HW_HOST');
                    const port = configService.get('RABBIT_PORT') || configService.get('RABBIT_HW_PORT');
                    if (!user || !password || !host || !port) {
                        throw new Error('Missing necessary RabbitMQ Services variables for connection factory');
                    }
                    return nestjs_rabbitmq_1.RabbitMQModule.AmqpConnectionFactory({
                        uri: `amqp://${user}:${password}@${host}:${port}`,
                        connectionInitOptions: { wait: true, timeout: 60000 },
                    });
                },
            },
            broker_service_1.BrokerService
        ],
        exports: [
            broker_service_1.BrokerService
        ],
    })
], BrokerModule);
//# sourceMappingURL=broker.module.js.map