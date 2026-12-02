import { Injectable, Logger } from '@nestjs/common';
import { SYNCABLE_MUTEX_NAME, SYNCABLE_TICK_INTERVAL } from '../syncable';
import { RedisService } from 'src/common/providers/memStorage/redis.service';

@Injectable()
export class SyncableLock {
    private readonly logger = new Logger(SyncableLock.name);
    private readonly lockKey: string;
    private readonly lockTimeout: number;
    private lockValue: string | null = null;

    constructor(
        private readonly redis: RedisService,
    ) {
        this.lockKey = SYNCABLE_MUTEX_NAME;
        const tickMs = Number(process.env.MANAGER_SYNCH_INTERVAL) || SYNCABLE_TICK_INTERVAL;
        // Mínimo de 2 segundos para o lock não expirar antes do dispatch completar
        this.lockTimeout = Math.max(2, Math.floor((tickMs * 0.8) / 1000));
    }

    /**
     * @description Tenta adquirir o lock distribuído
     * Usa SET key value EX ttl NX (atômico) para evitar lock sem TTL
     */
    async lock(): Promise<boolean> {
        try {
            this.lockValue = `${process.pid}:${Date.now()}`;

            const acquired = await this.redis.setNxEx(this.lockKey, this.lockValue, this.lockTimeout);

            if (!acquired) {
                this.lockValue = null;
            }

            return acquired;
        } catch (error: any) {
            this.logger.error(`Erro ao adquirir lock: ${error.message}`);
            this.lockValue = null;
            return false;
        }
    }

    /**
     * @description Libera o lock distribuído
     * Usa Lua script para compare-and-delete atômico
     */
    async release(): Promise<void> {
        if (!this.lockValue) {
            return;
        }

        try {
            const result = await this.redis.eval(
                `if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end`,
                [this.lockKey],
                [this.lockValue],
            );

            if (result === 0) {
                this.logger.warn(`Lock expirou ou foi adquirido por outra instância`);
            }
        } catch (error) {
            this.logger.error(`Erro ao liberar lock: ${error.message}`);
        } finally {
            this.lockValue = null;
        }
    }

    /**
     * @description Verifica se o lock está ativo
     */
    async isLocked(): Promise<boolean> {
        return await this.redis.exists(this.lockKey);
    }
}
