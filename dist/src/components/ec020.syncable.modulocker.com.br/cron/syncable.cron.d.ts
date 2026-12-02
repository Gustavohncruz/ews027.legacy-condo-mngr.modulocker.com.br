import { DataSource } from 'typeorm';
import { SyncableLock } from '../service/syncable.lock';
import { SyncableQueueService } from '../service/syncable.service';
export declare class SyncableCron {
    private readonly lockService;
    private readonly dataSource;
    private readonly syncableService;
    private readonly dataSourcePg;
    private readonly dataSourceLegacy;
    private readonly logger;
    constructor(lockService: SyncableLock, dataSource: DataSource, syncableService: SyncableQueueService, dataSourcePg: DataSource, dataSourceLegacy: DataSource);
    handleTick(): Promise<void>;
    private buildNextTouchExpression;
    private dispatch;
    private buildNextTouchExpressionPg;
    private dispatchPostgres;
    private buildNextTouchExpressionLegacy;
    private dispatchLegacy;
}
