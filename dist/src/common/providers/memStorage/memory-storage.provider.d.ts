import Redis from 'ioredis';
export declare class MemoryStorage {
    private readonly redis;
    constructor(redis: Redis);
    set(key: string, value: any, seconds?: number): Promise<void>;
    get(key: string): Promise<any>;
    del(key: string): Promise<boolean>;
    keys(pattern?: string): Promise<string[]>;
    getByKeys(pattern?: string): Promise<any[]>;
}
