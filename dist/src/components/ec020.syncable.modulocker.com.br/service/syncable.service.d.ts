import { Queue } from 'bullmq';
export interface SyncableAddInterface {
    success: boolean;
    message: string;
    jobId?: string;
    error?: string;
}
export declare class SyncableQueueService {
    private readonly syncableQueue;
    constructor(syncableQueue: Queue);
    publish(entityId: string): Promise<SyncableAddInterface>;
}
