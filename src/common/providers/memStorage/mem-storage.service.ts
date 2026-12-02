import { Injectable } from "@nestjs/common";
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';

@Injectable()
export class MemStorageService {
    constructor(
        @InjectRedis()
        private readonly redis: Redis,
    ) { }

    // -----------------------
    // 🔑 Key operations
    // -----------------------

    async store(key: string, value: any, seconds = 0): Promise<void> {
        await this.redis.set(key, JSON.stringify(value));
        if (seconds > 0) await this.redis.expire(key, seconds);
    }

    async get<T = any>(key: string): Promise<T | null> {
        const value = await this.redis.get(key);
        return value ? JSON.parse(value) : null;
    }

    async remove(key: string): Promise<boolean> {
        const result = await this.redis.del(key);
        return result > 0;
    }

    async exists(key: string): Promise<boolean> {
        const exists = await this.redis.exists(key);
        return exists === 1;
    }

    async expire(key: string, seconds: number): Promise<boolean> {
        const result = await this.redis.expire(key, seconds);
        return result === 1;
    }

    async ttl(key: string): Promise<number> {
        return await this.redis.ttl(key);
    }

    async rename(oldKey: string, newKey: string): Promise<void> {
        await this.redis.rename(oldKey, newKey);
    }

    // -----------------------
    // 🔍 Scan
    // -----------------------

    async scanByPattern(pattern: string): Promise<any[]> {
        const result: any[] = [];
        let cursor = '0';

        do {
            const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
            if (keys.length > 0) {
                const values = await this.redis.mget(...keys);
                values.forEach((val) => {
                    if (val !== null) result.push(JSON.parse(val));
                });
            }
            cursor = nextCursor;
        } while (cursor !== '0');

        return result;
    }

    // -----------------------
    // 🧮 Hashes
    // -----------------------

    async hset(key: string, field: string, value: any): Promise<void> {
        await this.redis.hset(key, field, JSON.stringify(value));
    }

    async hget<T = any>(key: string, field: string): Promise<T | null> {
        const value = await this.redis.hget(key, field);
        return value ? JSON.parse(value) : null;
    }

    async hmset(key: string, obj: Record<string, any>): Promise<void> {
        const entries = Object.entries(obj).flatMap(([k, v]) => [k, JSON.stringify(v)]);
        await this.redis.hmset(key, ...entries);
    }

    async hgetall<T = any>(key: string): Promise<Record<string, T>> {
        const raw = await this.redis.hgetall(key);
        const result: Record<string, T> = {};
        for (const k in raw) {
            result[k] = JSON.parse(raw[k]);
        }
        return result;
    }

    // -----------------------
    // 📜 Lists
    // -----------------------

    async lpush(key: string, ...values: any[]): Promise<void> {
        await this.redis.lpush(key, ...values.map(v => JSON.stringify(v)));
    }

    async rpush(key: string, ...values: any[]): Promise<void> {
        await this.redis.rpush(key, ...values.map(v => JSON.stringify(v)));
    }

    async lrange<T = any>(key: string, start = 0, end = -1): Promise<T[]> {
        const list = await this.redis.lrange(key, start, end);
        return list.map(v => JSON.parse(v));
    }

    async lpop<T = any>(key: string): Promise<T | null> {
        const val = await this.redis.lpop(key);
        return val ? JSON.parse(val) : null;
    }

    async rpop<T = any>(key: string): Promise<T | null> {
        const val = await this.redis.rpop(key);
        return val ? JSON.parse(val) : null;
    }

    async llen(key: string): Promise<number> {
        return await this.redis.llen(key);
    }

    // -----------------------
    // ✅ Sets
    // -----------------------

    async sadd(key: string, ...values: string[]): Promise<void> {
        await this.redis.sadd(key, ...values);
    }

    async srem(key: string, ...values: string[]): Promise<void> {
        await this.redis.srem(key, ...values);
    }

    async smembers(key: string): Promise<string[]> {
        return await this.redis.smembers(key);
    }

    async sismember(key: string, value: string): Promise<boolean> {
        return (await this.redis.sismember(key, value)) === 1;
    }

    // -----------------------
    // 🧪 Utilitários
    // -----------------------

    async flushAll(): Promise<void> {
        await this.redis.flushall();
    }

    async ping(): Promise<string> {
        return await this.redis.ping();
    }

    async info(): Promise<string> {
        return await this.redis.info();
    }

    /**
    * @description Retorna apenas as chaves que batem com o padrão informado
    * @param pattern padrão Redis (ex: atrio:topics:*)
    * @returns lista de chaves matching
    */
    async scanKeys(pattern: string): Promise<string[]> {
        const keys: string[] = [];
        let cursor = '0';

        do {
            const [nextCursor, found] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
            keys.push(...found);
            cursor = nextCursor;
        } while (cursor !== '0');

        return keys;
    }

}