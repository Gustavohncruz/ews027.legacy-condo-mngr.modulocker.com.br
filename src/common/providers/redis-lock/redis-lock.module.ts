import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RedisLockService } from './redis-lock.service';
import { RedisModule } from '@nestjs-modules/ioredis';

@Module({
    imports: [
        RedisModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'single',
                options: {
                    host: configService.get<string>('REDIS_HOST'),
                    port: +configService.get<string>('REDIS_PORT'),
                    password: configService.get<string>('REDIS_PASSWORD')
                }
            })
        })
    ],
    providers:[
        RedisLockService
    ],
    exports: [
        RedisLockService
    ],
})
export class RedisLockModule { }

