"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemStorageModule = void 0;
const ioredis_1 = require("@nestjs-modules/ioredis");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mem_storage_service_1 = require("./mem-storage.service");
const redis_service_1 = require("./redis.service");
require('dotenv').config();
let MemStorageModule = class MemStorageModule {
};
exports.MemStorageModule = MemStorageModule;
exports.MemStorageModule = MemStorageModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            ioredis_1.RedisModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    type: 'single',
                    url: `redis://${configService.get('REDIS_HOST')}:${configService.get('REDIS_PORT')}`,
                    options: {
                        password: configService.get('REDIS_PASSWORD'),
                    },
                }),
            }),
        ],
        providers: [
            mem_storage_service_1.MemStorageService,
            redis_service_1.RedisService
        ],
        exports: [
            mem_storage_service_1.MemStorageService,
            redis_service_1.RedisService
        ]
    })
], MemStorageModule);
//# sourceMappingURL=mem-storage.module.js.map