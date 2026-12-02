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
var RedisService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const ioredis_1 = require("@nestjs-modules/ioredis");
const common_1 = require("@nestjs/common");
const ioredis_2 = require("ioredis");
let RedisService = RedisService_1 = class RedisService {
    constructor(client) {
        this.client = client;
        this.subscriber = null;
        this.logger = new common_1.Logger(RedisService_1.name);
        this.isConnected = false;
    }
    async get(key) {
        return this.client.get(key);
    }
    async set(key, value, ttlSeconds) {
        if (ttlSeconds) {
            await this.client.setex(key, ttlSeconds, value);
        }
        else {
            await this.client.set(key, value);
        }
    }
    async setnx(key, value) {
        const result = await this.client.setnx(key, value);
        return result === 1;
    }
    async setNxEx(key, value, ttlSeconds) {
        const result = await this.client.set(key, value, 'EX', ttlSeconds, 'NX');
        return result === 'OK';
    }
    async eval(script, keys, args) {
        return this.client.eval(script, keys.length, ...keys, ...args);
    }
    async incr(key) {
        return this.client.incr(key);
    }
    async incrby(key, increment) {
        return this.client.incrby(key, increment);
    }
    async decr(key) {
        return this.client.decr(key);
    }
    async hget(key, field) {
        return this.client.hget(key, field);
    }
    async hset(key, fieldOrData, value) {
        if (typeof fieldOrData === 'string' && value !== undefined) {
            await this.client.hset(key, fieldOrData, value);
        }
        else if (typeof fieldOrData === 'object') {
            const entries = Object.entries(fieldOrData).flat().map(String);
            if (entries.length > 0) {
                await this.client.hset(key, ...entries);
            }
        }
    }
    async hgetall(key) {
        return this.client.hgetall(key);
    }
    async hdel(key, ...fields) {
        return this.client.hdel(key, ...fields);
    }
    async hincrby(key, field, increment) {
        return this.client.hincrby(key, field, increment);
    }
    async hexists(key, field) {
        const result = await this.client.hexists(key, field);
        return result === 1;
    }
    async lpush(key, ...values) {
        return this.client.lpush(key, ...values);
    }
    async rpush(key, ...values) {
        return this.client.rpush(key, ...values);
    }
    async lpop(key) {
        return this.client.lpop(key);
    }
    async rpop(key) {
        return this.client.rpop(key);
    }
    async lrange(key, start, stop) {
        return this.client.lrange(key, start, stop);
    }
    async llen(key) {
        return this.client.llen(key);
    }
    async ltrim(key, start, stop) {
        await this.client.ltrim(key, start, stop);
    }
    async sadd(key, ...members) {
        return this.client.sadd(key, ...members);
    }
    async srem(key, ...members) {
        return this.client.srem(key, ...members);
    }
    async smembers(key) {
        return this.client.smembers(key);
    }
    async sismember(key, member) {
        const result = await this.client.sismember(key, member);
        return result === 1;
    }
    async scard(key) {
        return this.client.scard(key);
    }
    async zadd(key, score, member) {
        return this.client.zadd(key, score, member);
    }
    async zrem(key, ...members) {
        return this.client.zrem(key, ...members);
    }
    async zrange(key, start, stop) {
        return this.client.zrange(key, start, stop);
    }
    async zrangebyscore(key, min, max, options) {
        if (options?.limit) {
            return this.client.zrangebyscore(key, min, max, 'LIMIT', options.limit.offset, options.limit.count);
        }
        return this.client.zrangebyscore(key, min, max);
    }
    async zremrangebyscore(key, min, max) {
        return this.client.zremrangebyscore(key, min, max);
    }
    async zcard(key) {
        return this.client.zcard(key);
    }
    async exists(key) {
        const result = await this.client.exists(key);
        return result === 1;
    }
    async expire(key, seconds) {
        const result = await this.client.expire(key, seconds);
        return result === 1;
    }
    async ttl(key) {
        return this.client.ttl(key);
    }
    async del(...keys) {
        return this.client.del(...keys);
    }
    async keys(pattern) {
        return this.client.keys(pattern);
    }
    async scan(pattern, count = 100) {
        const keys = [];
        let cursor = '0';
        do {
            const [newCursor, foundKeys] = await this.client.scan(cursor, 'MATCH', pattern, 'COUNT', count);
            cursor = newCursor;
            keys.push(...foundKeys);
        } while (cursor !== '0');
        return keys;
    }
    async pipeline(commands) {
        const pipeline = this.client.pipeline();
        commands.forEach(([cmd, ...args]) => {
            pipeline[cmd](...args);
        });
        return pipeline.exec();
    }
    async getJson(key) {
        const value = await this.get(key);
        if (!value)
            return null;
        try {
            return JSON.parse(value);
        }
        catch {
            return null;
        }
    }
    async setJson(key, value, ttlSeconds) {
        await this.set(key, JSON.stringify(value), ttlSeconds);
    }
    async lpushJson(key, value, maxLength) {
        await this.lpush(key, JSON.stringify(value));
        if (maxLength) {
            await this.ltrim(key, 0, maxLength - 1);
        }
    }
    async lrangeJson(key, start, stop) {
        const items = await this.lrange(key, start, stop);
        return items
            .map((item) => {
            try {
                return JSON.parse(item);
            }
            catch {
                return null;
            }
        })
            .filter((item) => item !== null);
    }
    async getInfo(section) {
        const info = section
            ? await this.client.info(section)
            : await this.client.info();
        const result = {};
        info.split('\r\n').forEach((line) => {
            if (line && !line.startsWith('#')) {
                const [key, value] = line.split(':');
                if (key && value) {
                    result[key] = value;
                }
            }
        });
        return result;
    }
    async getStats() {
        const info = await this.getInfo();
        const dbInfo = await this.getInfo('keyspace');
        let totalKeys = 0;
        Object.entries(dbInfo).forEach(([key, value]) => {
            if (key.startsWith('db')) {
                const match = value.match(/keys=(\d+)/);
                if (match)
                    totalKeys += parseInt(match[1], 10);
            }
        });
        const hits = parseInt(info.keyspace_hits || '0', 10);
        const misses = parseInt(info.keyspace_misses || '0', 10);
        const hitRate = hits + misses > 0 ? (hits / (hits + misses)) * 100 : 0;
        return {
            connected: true,
            uptime: parseInt(info.uptime_in_seconds || '0', 10),
            usedMemory: info.used_memory_human || '0',
            usedMemoryBytes: parseInt(info.used_memory || '0', 10),
            connectedClients: parseInt(info.connected_clients || '0', 10),
            totalCommandsProcessed: parseInt(info.total_commands_processed || '0', 10),
            keyspaceHits: hits,
            keyspaceMisses: misses,
            hitRate: Math.round(hitRate * 100) / 100,
            totalKeys,
        };
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, ioredis_1.InjectRedis)()),
    __metadata("design:paramtypes", [ioredis_2.default])
], RedisService);
//# sourceMappingURL=redis.service.js.map