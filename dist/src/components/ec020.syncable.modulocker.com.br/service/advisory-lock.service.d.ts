import { OnModuleDestroy } from '@nestjs/common';
import { DataSource } from 'typeorm';
export declare class AdvisoryLockService implements OnModuleDestroy {
    private readonly dataSource;
    private readonly activeLocks;
    private readonly logger;
    constructor(dataSource: DataSource);
    onModuleDestroy(): Promise<void>;
    getSemaphoreId(entityId: string, service: string): number;
    tryLock(semaphoreId: number, timeoutMs?: number): Promise<boolean>;
    unlock(semaphoreId: number): Promise<void>;
    isLocked(semaphoreId: number): boolean;
    withLock<T>(semaphoreId: number, fn: () => Promise<T>, timeoutMs?: number): Promise<T | null>;
}
