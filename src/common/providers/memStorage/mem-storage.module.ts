import { RedisModule } from "@nestjs-modules/ioredis";
import { Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MemStorageService } from "./mem-storage.service";
import { RedisService } from "./redis.service";


require('dotenv').config()

@Global()
@Module({
    imports: [
        RedisModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'single', // Adiciona o tipo de instância do Redis
                url: `redis://${configService.get<string>('REDIS_HOST')}:${configService.get<number>('REDIS_PORT')}`,
                options: {
                    password: configService.get<string>('REDIS_PASSWORD'),
                },
            }),
        }),
    ],
    providers: [
        MemStorageService,
        RedisService
    ],
    exports: [
        MemStorageService,
        RedisService
    ]
})
export class MemStorageModule { } 
