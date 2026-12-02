import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RedisModule } from '@nestjs-modules/ioredis';
import { MemoryStorage } from './memory-storage.provider';
import { RedisService } from './redis.service';

@Module({
  imports: [
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'single', // Adiciona o tipo de instância do Redis
        url: `redis://${configService.get<string>('REDIS_HOST')}:${+configService.get<string>('REDIS_PORT')}`,
        options: {
          //username: configService.get<string>('REDIS_USERNAME'),  
          password: configService.get<string>('REDIS_PASSWORD'),  
        },
      }),
    }),
  ],
  providers: [
    MemoryStorage,
    RedisService
  ],
  exports: [
    MemoryStorage,
    RedisService
  ],
})
export class MemStorageModule {}
