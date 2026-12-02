import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Repository } from 'typeorm';
import Redis from 'ioredis';
import { SyncableDispatcher } from '../provider/syncable-dispatcher.provider';
import { AdvisoryLockService } from './advisory-lock.service';
import { SyncableLegacyModel } from '../entity/syncable-legacy.entity';
import { SyncableAttemptErrorLegacyModel } from '../entity/syncable-attempt-error-legacy.entity';
export declare class SyncableProcessor extends WorkerHost {
    private readonly legacyRepo;
    private readonly legacyErrorRepo;
    private readonly dispatcher;
    private readonly advisoryLock;
    private readonly redisClient;
    private readonly logger;
    private readonly semaphores;
    constructor(legacyRepo: Repository<SyncableLegacyModel>, legacyErrorRepo: Repository<SyncableAttemptErrorLegacyModel>, dispatcher: SyncableDispatcher, advisoryLock: AdvisoryLockService, redisClient: Redis);
    private getSemaphore;
    private resolveMaxAttempts;
    private resolveNextTouchMinutesForService;
    private loadSyncable;
    process(job: Job, token?: string): Promise<any>;
    private saveAttemptError;
    private applyNextTouch;
    private executeSyncable;
}
