
import { InjectRedis } from '@nestjs-modules/ioredis';
import { Redis } from 'ioredis';
import { Injectable } from '@nestjs/common';
import { Mutex } from 'redis-semaphore'

@Injectable()
export class RedisLockService {

    static semaphores: Map<string, Mutex> = new Map<string, Mutex>([]);
    private semaphoreDefaultTimeout: number = 120000; //ms
    private semaphoreRefreshInterval: number = 10; //ms

    constructor(
        @InjectRedis()
        private readonly redis: Redis,
    ) { }

    /**
     * @brief cria um novo semáforo compartilhado
     * @param resource 
     */
    private createMutexIfNotExists(resource: string, timeout: number): Mutex {

        if (RedisLockService.semaphores.get(resource) !== undefined)
            return RedisLockService.semaphores.get(resource);

        let mutex = new Mutex(
            this.redis,
            resource,
            {
                lockTimeout: this.semaphoreDefaultTimeout,
                refreshInterval: this.semaphoreRefreshInterval,
                acquireAttemptsLimit: 1000,
                acquireTimeout: this.semaphoreDefaultTimeout,                
            }
        );
        RedisLockService.semaphores.set(resource, mutex);
        return mutex;
    }

    /**
     * @brief TryLock para o semáforo de um determinado Moduocker
     * @param serialNumber 
     * @param timeout 
     * @returns 
     */
    async acquireLock(serialNumber: string, timeout: number = 30000): Promise<boolean> {

        let sem = RedisLockService.semaphores.get(serialNumber);
        if (!sem) {
            sem = this.createMutexIfNotExists(serialNumber, timeout);

            if (!sem)
                throw new Error('Erro ao iniciar o semáforo');

            RedisLockService.semaphores.set(serialNumber, sem);
        }

        return await sem.tryAcquire()
    }

    /**
     * @brief Release para o semáforo de um determinado Modulocker
     * @param serialNumber 
     */
    async releaseLock(serialNumber: string): Promise<void> {

        let sem = RedisLockService.semaphores.get(serialNumber);
        if (sem)
            await sem.release();
    }
}
