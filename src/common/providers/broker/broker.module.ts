import { RabbitMQModule, AmqpConnection } from "@golevelup/nestjs-rabbitmq";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { BrokerService } from "./broker.service";
import { rabbitConnectionManagerOptions, rabbitRpcErrorHandler } from "src/common/constants/rabbit-connection";

@Module({
    imports: [
      /*RabbitMQModule.forRootAsync(RabbitMQModule, {
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => {
          const user = configService.get<string>('RABBIT_HW_USER');
          const password = configService.get<string>('RABBIT_HW_PASSWORD');
          const host = configService.get<string>('RABBIT_HW_HOST');
          const port = configService.get<number>('RABBIT_HW_PORT');
  
          if (!user || !password || !host || !port) {
            throw new Error('Missing necessary RabbitMQ environment variables');
          }
  
          return {
            exchanges: [],
            enableDirectReplyTo: true,
            uri: `amqp://${user}:${password}@${host}:${port}`,
            connectionInitOptions: { wait: true, timeout: 60000 },
            connectionManagerOptions: rabbitConnectionManagerOptions,
            defaultRpcErrorHandler: rabbitRpcErrorHandler,
            name: 'broker-devices',
          };
        },
      }),*/
    ],
    providers: [
      // 1. Provider para a conexão de DEVICES (Hardware)
      {
        provide: 'AMQP_CONNECTION_DEVICES',
        inject: [ConfigService],
        useFactory: async (configService: ConfigService) => {
          const user = configService.get<string>('RABBIT_HW_USER');
          const password = configService.get<string>('RABBIT_HW_PASSWORD');
          const host = configService.get<string>('RABBIT_HW_HOST');
          const port = configService.get<number>('RABBIT_HW_PORT');

          if (!user || !password || !host || !port) {
            throw new Error('Missing necessary RabbitMQ HW variables for connection factory');
          }
  
          return RabbitMQModule.AmqpConnectionFactory({
            uri: `amqp://${user}:${password}@${host}:${port}`,
            connectionInitOptions: {
              wait: true,
              timeout: 60000,
            },
            connectionManagerOptions: rabbitConnectionManagerOptions,
          });
        },
      },
      // 2. Provider para a conexão de SERVICES (Software/RPC)
      {
        provide: 'AMQP_CONNECTION_SERVICES',
        inject: [ConfigService],
        useFactory: async (configService: ConfigService) => {
          // Lendo as variáveis da rede de serviços
          const user = configService.get<string>('RABBIT_USER') || configService.get<string>('RABBIT_HW_USER');
          const password = configService.get<string>('RABBIT_PASSWORD') || configService.get<string>('RABBIT_HW_PASSWORD');
          const host = configService.get<string>('RABBIT_HOST') || configService.get<string>('RABBIT_HW_HOST');
          const port = configService.get<number>('RABBIT_PORT') || configService.get<number>('RABBIT_HW_PORT');

          if (!user || !password || !host || !port) {
            throw new Error('Missing necessary RabbitMQ Services variables for connection factory');
          }
  
          return RabbitMQModule.AmqpConnectionFactory({
            uri: `amqp://${user}:${password}@${host}:${port}`,
            connectionInitOptions: { wait: true, timeout: 60000 },
          });
        },
      },
      BrokerService
    ],
    exports: [
        BrokerService
    ],
  })
  export class BrokerModule {}
  