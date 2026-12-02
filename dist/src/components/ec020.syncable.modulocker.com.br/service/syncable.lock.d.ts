import { RedisService } from 'src/common/providers/memStorage/redis.service';
export declare class SyncableLock {
    private readonly redis;
    private readonly logger;
    private readonly lockKey;
    private readonly lockTimeout;
    private lockValue;
    constructor(redis: RedisService);
    lock(): Promise<boolean>;
    release(): Promise<void>;
    isLocked(): Promise<boolean>;
}
