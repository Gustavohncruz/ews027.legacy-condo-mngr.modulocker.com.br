import { AmqpConnection, RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { ConfigModule, ConfigService } from "@nestjs/config";
import { Global, Logger, Module } from "@nestjs/common";
import { MessabusService } from './message-bus.service';
import { QueueNames } from 'src/common/constants/queues';
import { rabbitConnectionManagerOptions, rabbitRpcErrorHandler } from 'src/common/constants/rabbit-connection';

@Global()
@Module({
    imports: [
        RabbitMQModule.forRootAsync(RabbitMQModule, {
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
              const user = configService.get<string>('RABBIT_USER');
              const password = configService.get<string>('RABBIT_PASSWORD');
              const host = configService.get<string>('RABBIT_HOST');
              const port = configService.get<number>('RABBIT_PORT');
      
              Logger.debug("Iniciando message-bus broker: " + host + ":" + port);
      
              return {
                exchanges: [
                  { name: QueueNames.legacyModulockerExchange, type: 'direct', createExchangeIfNotExists: true },
                  { name: QueueNames.legacyModulockerGetSettingExchange, type: 'direct', createExchangeIfNotExists: true },
                  { name: QueueNames.legacy_integrator_user_sync_exchange, type: 'direct', createExchangeIfNotExists: true },
                ],
                // ADICIONADO: Força a criação da fila na inicialização!
                queues: [
                  {
                    name: QueueNames.legacy_integrator_user_sync_queue,
                    options: { durable: true },
                    exchange: QueueNames.legacy_integrator_user_sync_exchange,
                    routingKey: QueueNames.legacy_integrator_user_sync_routing_key,
                    createQueueIfNotExists: true
                  }
                ],
                enableDirectReplyTo: true,
                uri: `amqp://${user}:${password}@${host}:${port}`,
                connectionInitOptions: { wait: true, timeout: 60000 },
                connectionManagerOptions: rabbitConnectionManagerOptions,
                defaultRpcErrorHandler: rabbitRpcErrorHandler,
                name: 'broker-services',
              };
            },
          }),    
    ],
    providers: [
        MessabusService,
        {
            provide: 'AMQP_CONNECTION_SERVICES',
            useFactory: (connection: AmqpConnection, configService: ConfigService) => {
              const user = configService.get<string>('RABBIT_USER');
              const password = configService.get<string>('RABBIT_PASSWORD');
              const host = configService.get<string>('RABBIT_HOST');
              const port = configService.get<number>('RABBIT_PORT');
      
    
              if (!user || !password || !host || !port) {
                throw new Error('Missing necessary RabbitMQ environment variables');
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
            inject: [AmqpConnection, ConfigService],
          },
    ],
    exports: [
        MessabusService, RabbitMQModule
    ]
})
export class GoLevelUpMessageBusModule { }