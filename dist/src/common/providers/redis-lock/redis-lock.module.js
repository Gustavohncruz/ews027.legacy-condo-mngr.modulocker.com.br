"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisLockModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const redis_lock_service_1 = require("./redis-lock.service");
const ioredis_1 = require("@nestjs-modules/ioredis");
let RedisLockModule = class RedisLockModule {
};
exports.RedisLockModule = RedisLockModule;
exports.RedisLockModule = RedisLockModule = __decorate([
    (0, common_1.Module)({
        imports: [
            ioredis_1.RedisModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    type: 'single',
                    options: {
                        host: configService.get('REDIS_HOST'),
                        port: +configService.get('REDIS_PORT'),
                        password: configService.get('REDIS_PASSWORD')
                    }
                })
            })
        ],
        providers: [
            redis_lock_service_1.RedisLockService
        ],
        exports: [
            redis_lock_service_1.RedisLockService
        ],
    })
], RedisLockModule);
//# sourceMappingURL=redis-lock.module.js.map