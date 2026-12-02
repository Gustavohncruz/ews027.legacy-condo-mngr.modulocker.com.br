import { Redis } from 'ioredis';
import { Mutex } from 'redis-semaphore';
export declare class RedisLockService {
    private readonly redis;
    static semaphores: Map<string, Mutex>;
    private semaphoreDefaultTimeout;
    private semaphoreRefreshInterval;
    constructor(redis: Redis);
    private createMutexIfNotExists;
    acquireLock(serialNumber: string, timeout?: number): Promise<boolean>;
    releaseLock(serialNumber: string): Promise<void>;
}
