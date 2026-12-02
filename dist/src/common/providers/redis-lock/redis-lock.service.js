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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var RedisLockService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisLockService = void 0;
const ioredis_1 = require("@nestjs-modules/ioredis");
const ioredis_2 = require("ioredis");
const common_1 = require("@nestjs/common");
const redis_semaphore_1 = require("redis-semaphore");
let RedisLockService = RedisLockService_1 = class RedisLockService {
    constructor(redis) {
        this.redis = redis;
        this.semaphoreDefaultTimeout = 120000;
        this.semaphoreRefreshInterval = 10;
    }
    createMutexIfNotExists(resource, timeout) {
        if (RedisLockService_1.semaphores.get(resource) !== undefined)
            return RedisLockService_1.semaphores.get(resource);
        let mutex = new redis_semaphore_1.Mutex(this.redis, resource, {
            lockTimeout: this.semaphoreDefaultTimeout,
            refreshInterval: this.semaphoreRefreshInterval,
            acquireAttemptsLimit: 1000,
            acquireTimeout: this.semaphoreDefaultTimeout,
        });
        RedisLockService_1.semaphores.set(resource, mutex);
        return mutex;
    }
    async acquireLock(serialNumber, timeout = 30000) {
        let sem = RedisLockService_1.semaphores.get(serialNumber);
        if (!sem) {
            sem = this.createMutexIfNotExists(serialNumber, timeout);
            if (!sem)
                throw new Error('Erro ao iniciar o semáforo');
            RedisLockService_1.semaphores.set(serialNumber, sem);
        }
        return await sem.tryAcquire();
    }
    async releaseLock(serialNumber) {
        let sem = RedisLockService_1.semaphores.get(serialNumber);
        if (sem)
            await sem.release();
    }
};
exports.RedisLockService = RedisLockService;
RedisLockService.semaphores = new Map([]);
exports.RedisLockService = RedisLockService = RedisLockService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, ioredis_1.InjectRedis)()),
    __metadata("design:paramtypes", [ioredis_2.Redis])
], RedisLockService);
//# sourceMappingURL=redis-lock.service.js.map