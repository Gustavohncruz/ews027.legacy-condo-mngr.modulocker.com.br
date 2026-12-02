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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemStorageService = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = require("@nestjs-modules/ioredis");
const ioredis_2 = require("ioredis");
let MemStorageService = class MemStorageService {
    constructor(redis) {
        this.redis = redis;
    }
    async store(key, value, seconds = 0) {
        await this.redis.set(key, JSON.stringify(value));
        if (seconds > 0)
            await this.redis.expire(key, seconds);
    }
    async get(key) {
        const value = await this.redis.get(key);
        return value ? JSON.parse(value) : null;
    }
    async remove(key) {
        const result = await this.redis.del(key);
        return result > 0;
    }
    async exists(key) {
        const exists = await this.redis.exists(key);
        return exists === 1;
    }
    async expire(key, seconds) {
        const result = await this.redis.expire(key, seconds);
        return result === 1;
    }
    async ttl(key) {
        return await this.redis.ttl(key);
    }
    async rename(oldKey, newKey) {
        await this.redis.rename(oldKey, newKey);
    }
    async scanByPattern(pattern) {
        const result = [];
        let cursor = '0';
        do {
            const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
            if (keys.length > 0) {
                const values = await this.redis.mget(...keys);
                values.forEach((val) => {
                    if (val !== null)
                        result.push(JSON.parse(val));
                });
            }
            cursor = nextCursor;
        } while (cursor !== '0');
        return result;
    }
    async hset(key, field, value) {
        await this.redis.hset(key, field, JSON.stringify(value));
    }
    async hget(key, field) {
        const value = await this.redis.hget(key, field);
        return value ? JSON.parse(value) : null;
    }
    async hmset(key, obj) {
        const entries = Object.entries(obj).flatMap(([k, v]) => [k, JSON.stringify(v)]);
        await this.redis.hmset(key, ...entries);
    }
    async hgetall(key) {
        const raw = await this.redis.hgetall(key);
        const result = {};
        for (const k in raw) {
            result[k] = JSON.parse(raw[k]);
        }
        return result;
    }
    async lpush(key, ...values) {
        await this.redis.lpush(key, ...values.map(v => JSON.stringify(v)));
    }
    async rpush(key, ...values) {
        await this.redis.rpush(key, ...values.map(v => JSON.stringify(v)));
    }
    async lrange(key, start = 0, end = -1) {
        const list = await this.redis.lrange(key, start, end);
        return list.map(v => JSON.parse(v));
    }
    async lpop(key) {
        const val = await this.redis.lpop(key);
        return val ? JSON.parse(val) : null;
    }
    async rpop(key) {
        const val = await this.redis.rpop(key);
        return val ? JSON.parse(val) : null;
    }
    async llen(key) {
        return await this.redis.llen(key);
    }
    async sadd(key, ...values) {
        await this.redis.sadd(key, ...values);
    }
    async srem(key, ...values) {
        await this.redis.srem(key, ...values);
    }
    async smembers(key) {
        return await this.redis.smembers(key);
    }
    async sismember(key, value) {
        return (await this.redis.sismember(key, value)) === 1;
    }
    async flushAll() {
        await this.redis.flushall();
    }
    async ping() {
        return await this.redis.ping();
    }
    async info() {
        return await this.redis.info();
    }
    async scanKeys(pattern) {
        const keys = [];
        let cursor = '0';
        do {
            const [nextCursor, found] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
            keys.push(...found);
            cursor = nextCursor;
        } while (cursor !== '0');
        return keys;
    }
};
exports.MemStorageService = MemStorageService;
exports.MemStorageService = MemStorageService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, ioredis_1.InjectRedis)()),
    __metadata("design:paramtypes", [ioredis_2.default])
], MemStorageService);
//# sourceMappingURL=mem-storage.service.js.map