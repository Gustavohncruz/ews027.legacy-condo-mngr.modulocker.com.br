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
var SyncableLock_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableLock = void 0;
const common_1 = require("@nestjs/common");
const syncable_1 = require("../syncable");
const redis_service_1 = require("../../../common/providers/memStorage/redis.service");
let SyncableLock = SyncableLock_1 = class SyncableLock {
    constructor(redis) {
        this.redis = redis;
        this.logger = new common_1.Logger(SyncableLock_1.name);
        this.lockValue = null;
        this.lockKey = syncable_1.SYNCABLE_MUTEX_NAME;
        const tickMs = Number(process.env.MANAGER_SYNCH_INTERVAL) || syncable_1.SYNCABLE_TICK_INTERVAL;
        this.lockTimeout = Math.max(2, Math.floor((tickMs * 0.8) / 1000));
    }
    async lock() {
        try {
            this.lockValue = `${process.pid}:${Date.now()}`;
            const acquired = await this.redis.setNxEx(this.lockKey, this.lockValue, this.lockTimeout);
            if (!acquired) {
                this.lockValue = null;
            }
            return acquired;
        }
        catch (error) {
            this.logger.error(`Erro ao adquirir lock: ${error.message}`);
            this.lockValue = null;
            return false;
        }
    }
    async release() {
        if (!this.lockValue) {
            return;
        }
        try {
            const result = await this.redis.eval(`if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end`, [this.lockKey], [this.lockValue]);
            if (result === 0) {
                this.logger.warn(`Lock expirou ou foi adquirido por outra instância`);
            }
        }
        catch (error) {
            this.logger.error(`Erro ao liberar lock: ${error.message}`);
        }
        finally {
            this.lockValue = null;
        }
    }
    async isLocked() {
        return await this.redis.exists(this.lockKey);
    }
};
exports.SyncableLock = SyncableLock;
exports.SyncableLock = SyncableLock = SyncableLock_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], SyncableLock);
//# sourceMappingURL=syncable.lock.js.map