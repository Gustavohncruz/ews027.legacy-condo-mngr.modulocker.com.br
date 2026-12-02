"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableConfig = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let SyncableConfig = class SyncableConfig {
    constructor(configService) {
        this.configService = configService;
    }
    get queueName() {
        return `${this.configService.get('DATABASE_DB')}-syncable-runner-queue`;
    }
    get maxAttempts() {
        return this.configService.get('SYNCABLE_MAX_ATTEMPTS') || 100;
    }
    get nextTouchMinutes() {
        return this.configService.get('SYNCABLE_NEXT_TOUCH_MINUTES') || 2;
    }
    get mutexName() {
        return `${this.configService.get('DATABASE_DB')}-syncable-mutex`;
    }
    get tickInterval() {
        return this.configService.get('MANAGER_SYNCH_INTERVAL') || 5000;
    }
    get jobInitialDelay() {
        return this.configService.get('SYNCABLE_JOB_INITIAL_DELAY') || 100;
    }
    get tableName() {
        return 'tbl_900_syncable_entities';
    }
    get nullUuid() {
        return '00000000-0000-4000-8000-000000000000';
    }
    get redisHost() {
        return this.configService.get('REDIS_HOST') || 'localhost';
    }
    get redisPort() {
        return this.configService.get('REDIS_PORT') || 6379;
    }
    get redisPassword() {
        return this.configService.get('REDIS_PASSWORD');
    }
    get redisDb() {
        return this.configService.get('REDIS_DB') || 0;
    }
};
exports.SyncableConfig = SyncableConfig;
exports.SyncableConfig = SyncableConfig = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], SyncableConfig);
//# sourceMappingURL=syncable.config.js.map