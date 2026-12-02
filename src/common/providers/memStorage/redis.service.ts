import { InjectRedis } from '@nestjs-modules/ioredis';
import {
    Injectable,
    Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/**
 * RedisService - Encapsula todas as operações do Redis
 *
 * Funcionalidades:
 * - Strings (get, set, del, incr, decr)
 * - Hashes (hget, hset, hgetall, hdel, hincrby)
 * - Lists (lpush, rpush, lpop, rpop, lrange, llen, ltrim)
 * - Sets (sadd, srem, smembers, sismember)
 * - Sorted Sets (zadd, zrem, zrange, zrangebyscore, zcard)
 * - Keys (exists, expire, ttl, del, keys, scan)
 * - Pub/Sub (publish, subscribe)
 */
@Injectable()
export class RedisService {

    private subscriber: Redis | null = null;
    private readonly logger = new Logger(RedisService.name);
    private isConnected = false;

    constructor(
        @InjectRedis()
        private readonly client: Redis
    ) { }

    // ==================== STRINGS ====================

    /**
     * Obtém valor de uma chave
     */
    async get(key: string): Promise<string | null> {
        
        return this.client.get(key);
    }

    /**
     * Define valor de uma chave
     * @param ttlSeconds - Tempo de expiração em segundos (opcional)
     */
    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {

        if (ttlSeconds) {
            await this.client.setex(key, ttlSeconds, value);
        } else {
            await this.client.set(key, value);
        }
    }

    /**
     * Define valor apenas se a chave não existir
     */
    async setnx(key: string, value: string): Promise<boolean> {

        const result = await this.client.setnx(key, value);
        return result === 1;
    }

    /**
     * SET key value EX ttl NX — atômico (setnx + expire numa única chamada)
     */
    async setNxEx(key: string, value: string, ttlSeconds: number): Promise<boolean> {
        const result = await this.client.set(key, value, 'EX', ttlSeconds, 'NX');
        return result === 'OK';
    }

    /**
     * Executa script Lua no Redis
     */
    async eval(script: string, keys: string[], args: string[]): Promise<any> {
        return this.client.eval(script, keys.length, ...keys, ...args);
    }

    /**
     * Incrementa valor numérico
     */
    async incr(key: string): Promise<number> {
        
        return this.client.incr(key);
    }

    /**
     * Incrementa valor numérico por quantidade
     */
    async incrby(key: string, increment: number): Promise<number> {
        
        return this.client.incrby(key, increment);
    }

    /**
     * Decrementa valor numérico
     */
    async decr(key: string): Promise<number> {
        
        return this.client.decr(key);
    }

    // ==================== HASHES ====================

    /**
     * Obtém campo de um hash
     */
    async hget(key: string, field: string): Promise<string | null> {
        
        return this.client.hget(key, field);
    }

    /**
     * Define campo em um hash
     */
    async hset(key: string, field: string, value: string): Promise<void>;
    async hset(key: string, data: Record<string, string | number>): Promise<void>;
    async hset(
        key: string,
        fieldOrData: string | Record<string, string | number>,
        value?: string,
    ): Promise<void> {
        
        if (typeof fieldOrData === 'string' && value !== undefined) {
            await this.client.hset(key, fieldOrData, value);
        } else if (typeof fieldOrData === 'object') {
            const entries = Object.entries(fieldOrData).flat().map(String);
            if (entries.length > 0) {
                await this.client.hset(key, ...entries);
            }
        }
    }

    /**
     * Obtém todos os campos de um hash
     */
    async hgetall(key: string): Promise<Record<string, string>> {
        
        return this.client.hgetall(key);
    }

    /**
     * Remove campo de um hash
     */
    async hdel(key: string, ...fields: string[]): Promise<number> {
        
        return this.client.hdel(key, ...fields);
    }

    /**
     * Incrementa campo numérico em hash
     */
    async hincrby(
        key: string,
        field: string,
        increment: number,
    ): Promise<number> {
        
        return this.client.hincrby(key, field, increment);
    }

    /**
     * Verifica se campo existe no hash
     */
    async hexists(key: string, field: string): Promise<boolean> {
        
        const result = await this.client.hexists(key, field);
        return result === 1;
    }

    // ==================== LISTS ====================

    /**
     * Adiciona elemento no início da lista
     */
    async lpush(key: string, ...values: string[]): Promise<number> {
        
        return this.client.lpush(key, ...values);
    }

    /**
     * Adiciona elemento no final da lista
     */
    async rpush(key: string, ...values: string[]): Promise<number> {
        
        return this.client.rpush(key, ...values);
    }

    /**
     * Remove e retorna primeiro elemento
     */
    async lpop(key: string): Promise<string | null> {
        
        return this.client.lpop(key);
    }

    /**
     * Remove e retorna último elemento
     */
    async rpop(key: string): Promise<string | null> {
        
        return this.client.rpop(key);
    }

    /**
     * Obtém elementos de um range da lista
     */
    async lrange(key: string, start: number, stop: number): Promise<string[]> {
        
        return this.client.lrange(key, start, stop);
    }

    /**
     * Obtém tamanho da lista
     */
    async llen(key: string): Promise<number> {
        
        return this.client.llen(key);
    }

    /**
     * Mantém apenas elementos no range especificado
     */
    async ltrim(key: string, start: number, stop: number): Promise<void> {
        
        await this.client.ltrim(key, start, stop);
    }

    // ==================== SETS ====================

    /**
     * Adiciona membros ao set
     */
    async sadd(key: string, ...members: string[]): Promise<number> {
        
        return this.client.sadd(key, ...members);
    }

    /**
     * Remove membros do set
     */
    async srem(key: string, ...members: string[]): Promise<number> {
        
        return this.client.srem(key, ...members);
    }

    /**
     * Obtém todos os membros do set
     */
    async smembers(key: string): Promise<string[]> {
        
        return this.client.smembers(key);
    }

    /**
     * Verifica se membro existe no set
     */
    async sismember(key: string, member: string): Promise<boolean> {
        
        const result = await this.client.sismember(key, member);
        return result === 1;
    }

    /**
     * Obtém quantidade de membros do set
     */
    async scard(key: string): Promise<number> {
        
        return this.client.scard(key);
    }

    // ==================== SORTED SETS ====================

    /**
     * Adiciona membro ao sorted set com score
     */
    async zadd(key: string, score: number, member: string): Promise<number> {
        
        return this.client.zadd(key, score, member);
    }

    /**
     * Remove membro do sorted set
     */
    async zrem(key: string, ...members: string[]): Promise<number> {
        
        return this.client.zrem(key, ...members);
    }

    /**
     * Obtém membros por range de índice
     */
    async zrange(key: string, start: number, stop: number): Promise<string[]> {
        
        return this.client.zrange(key, start, stop);
    }

    /**
     * Obtém membros por range de score
     */
    async zrangebyscore(
        key: string,
        min: number | string,
        max: number | string,
        options?: { limit?: { offset: number; count: number } },
    ): Promise<string[]> {
        
        if (options?.limit) {
            return this.client.zrangebyscore(
                key,
                min,
                max,
                'LIMIT',
                options.limit.offset,
                options.limit.count,
            );
        }
        return this.client.zrangebyscore(key, min, max);
    }

    /**
     * Remove membros por range de score
     */
    async zremrangebyscore(
        key: string,
        min: number | string,
        max: number | string,
    ): Promise<number> {
        
        return this.client.zremrangebyscore(key, min, max);
    }

    /**
     * Obtém quantidade de membros do sorted set
     */
    async zcard(key: string): Promise<number> {
        
        return this.client.zcard(key);
    }

    // ==================== KEYS ====================

    /**
     * Verifica se chave existe
     */
    async exists(key: string): Promise<boolean> {
        
        const result = await this.client.exists(key);
        return result === 1;
    }

    /**
     * Define tempo de expiração
     */
    async expire(key: string, seconds: number): Promise<boolean> {
        
        const result = await this.client.expire(key, seconds);
        return result === 1;
    }

    /**
     * Obtém TTL da chave
     */
    async ttl(key: string): Promise<number> {
        
        return this.client.ttl(key);
    }

    /**
     * Remove chave(s)
     */
    async del(...keys: string[]): Promise<number> {
        
        return this.client.del(...keys);
    }

    /**
     * Busca chaves por padrão (cuidado em produção!)
     */
    async keys(pattern: string): Promise<string[]> {
        
        return this.client.keys(pattern);
    }

    /**
     * Scan seguro para buscar chaves
     */
    async scan(pattern: string, count: number = 100): Promise<string[]> {
        
        const keys: string[] = [];
        let cursor = '0';

        do {
            const [newCursor, foundKeys] = await this.client.scan(
                cursor,
                'MATCH',
                pattern,
                'COUNT',
                count,
            );
            cursor = newCursor;
            keys.push(...foundKeys);
        } while (cursor !== '0');

        return keys;
    }

    // ==================== UTILITIES ====================

    /**
     * Executa múltiplos comandos em pipeline
     */
    async pipeline(
        commands: Array<[string, ...any[]]>,
    ): Promise<Array<[Error | null, any]>> {
        
        const pipeline = this.client.pipeline();
        commands.forEach(([cmd, ...args]) => {
            (pipeline as any)[cmd](...args);
        });
        return pipeline.exec() as Promise<Array<[Error | null, any]>>;
    }

    // ==================== JSON / INTERFACES ====================

    /**
     * Obtém e parseia JSON
     */
    async getJson<T>(key: string): Promise<T | null> {
        const value = await this.get(key);
        if (!value) return null;
        try {
            return JSON.parse(value) as T;
        } catch {
            return null;
        }
    }

    /**
     * Define valor como JSON
     */
    async setJson<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
        await this.set(key, JSON.stringify(value), ttlSeconds);
    }

    /**
     * Adiciona item JSON à lista (com limite)
     */
    async lpushJson<T>(key: string, value: T, maxLength?: number): Promise<void> {
        
        await this.lpush(key, JSON.stringify(value));
        if (maxLength) {
            await this.ltrim(key, 0, maxLength - 1);
        }
    }

    /**
     * Obtém lista como JSON
     */
    async lrangeJson<T>(key: string, start: number, stop: number): Promise<T[]> {
        const items = await this.lrange(key, start, stop);
        return items
            .map((item) => {
                try {
                    return JSON.parse(item) as T;
                } catch {
                    return null;
                }
            })
            .filter((item): item is T => item !== null);
    }

    // ==================== STATS/INFO ====================

    /**
     * Obtém informações do servidor Redis
     */
    async getInfo(section?: string): Promise<Record<string, string>> {
        

        const info = section
            ? await this.client.info(section)
            : await this.client.info();

        // Parse info string para objeto
        const result: Record<string, string> = {};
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

    /**
     * Obtém estatísticas resumidas do Redis
     */
    async getStats(): Promise<{
        connected: boolean;
        uptime: number;
        usedMemory: string;
        usedMemoryBytes: number;
        connectedClients: number;
        totalCommandsProcessed: number;
        keyspaceHits: number;
        keyspaceMisses: number;
        hitRate: number;
        totalKeys: number;
    }> {

        const info = await this.getInfo();
        const dbInfo = await this.getInfo('keyspace');

        // Conta total de keys em todos os dbs
        let totalKeys = 0;
        Object.entries(dbInfo).forEach(([key, value]) => {
            if (key.startsWith('db')) {
                const match = value.match(/keys=(\d+)/);
                if (match) totalKeys += parseInt(match[1], 10);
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
            totalCommandsProcessed: parseInt(
                info.total_commands_processed || '0',
                10,
            ),
            keyspaceHits: hits,
            keyspaceMisses: misses,
            hitRate: Math.round(hitRate * 100) / 100,
            totalKeys,
        };
    }
}
